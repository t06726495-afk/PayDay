#!/usr/bin/env python3
"""Find the loud moments in a long gameplay recording and optionally cut them into clips.

Method adapted from clipmine (MIT, https://github.com/appsmypass/clipmine): measure the RMS
loudness of the audio in short windows, take the median as the baseline, flag windows that
are well above it, merge nearby spikes into moments, pad them, and export each one.

Read-only against the source: clips are written to a separate folder.

Examples:
  find_highlights.py game.mp4                      # list moments only
  find_highlights.py game.mp4 --export --out clips # also cut clips
  find_highlights.py game.mp4 --sensitivity 6 --pre 8 --post 4 --export
"""
from __future__ import annotations

import argparse
import json
import math
import re
import shutil
import statistics
import subprocess
import sys
from pathlib import Path


def need(tool: str) -> str:
    path = shutil.which(tool)
    if not path:
        sys.exit(f"{tool} not found. Install it first (e.g. apt-get install -y ffmpeg).")
    return path


def duration(ffprobe: str, src: Path) -> float:
    out = subprocess.run(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


def rms_envelope(ffmpeg: str, src: Path, window: float, rate: int = 8000) -> list[float]:
    """RMS level in dB for each window of audio (mono, downsampled for speed)."""
    samples = max(1, int(rate * window))
    af = (
        f"aresample={rate},pan=mono|c0=0.5*c0+0.5*c1,asetnsamples=n={samples}:p=0,"
        "astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-"
    )
    proc = subprocess.run(
        [ffmpeg, "-hide_banner", "-nostats", "-i", str(src), "-vn", "-af", af, "-f", "null", "-"],
        capture_output=True, text=True,
    )
    if proc.returncode != 0 and "pan" in proc.stderr:
        # Mono source: retry without the stereo downmix.
        af = af.replace("pan=mono|c0=0.5*c0+0.5*c1,", "")
        proc = subprocess.run(
            [ffmpeg, "-hide_banner", "-nostats", "-i", str(src), "-vn", "-af", af, "-f", "null", "-"],
            capture_output=True, text=True,
        )
    levels = []
    for m in re.finditer(r"RMS_level=(-?[\d.]+|-?inf|nan)", proc.stdout):
        v = m.group(1)
        levels.append(-120.0 if v in ("-inf", "inf", "nan") else float(v))
    if not levels:
        sys.exit("Could not read any audio levels. Does the file have an audio track?")
    return levels


def find_moments(levels, window, threshold, min_len, merge_gap):
    moments, start = [], None
    for i, lv in enumerate(levels + [-120.0]):
        loud = lv >= threshold
        if loud and start is None:
            start = i
        elif not loud and start is not None:
            moments.append([start * window, i * window])
            start = None
    merged = []
    for s, e in moments:
        if merged and s - merged[-1][1] <= merge_gap:
            merged[-1][1] = e
        else:
            merged.append([s, e])
    return [m for m in merged if m[1] - m[0] >= min_len]


def peak_db(levels, window, s, e):
    a, b = int(s / window), max(int(s / window) + 1, int(e / window))
    return max(levels[a:b]) if levels[a:b] else -120.0


def fmt_time(t: float) -> str:
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("source", type=Path)
    p.add_argument("--sensitivity", type=float, default=8.0, help="dB above the median baseline (lower = more clips). Default 8")
    p.add_argument("--threshold", type=float, help="absolute dB threshold, overrides --sensitivity")
    p.add_argument("--window", type=float, default=0.5, help="analysis window in seconds. Default 0.5")
    p.add_argument("--min-length", type=float, default=1.0, help="ignore spikes shorter than this. Default 1s")
    p.add_argument("--merge-gap", type=float, default=6.0, help="merge spikes closer than this. Default 6s")
    p.add_argument("--pre", type=float, default=10.0, help="seconds kept before each moment (the build-up). Default 10")
    p.add_argument("--post", type=float, default=5.0, help="seconds kept after each moment. Default 5")
    p.add_argument("--top", type=int, help="keep only the N loudest moments")
    p.add_argument("--export", action="store_true", help="cut each moment into its own clip")
    p.add_argument("--out", type=Path, help="clip folder (default: <source>_highlights)")
    p.add_argument("--copy", action="store_true", help="stream-copy instead of re-encoding (fast, cuts snap to keyframes)")
    p.add_argument("--json", action="store_true", help="print results as JSON")
    a = p.parse_args()

    ffmpeg, ffprobe = need("ffmpeg"), need("ffprobe")
    src = a.source.resolve()
    if not src.exists():
        sys.exit(f"No such file: {src}")
    total = duration(ffprobe, src)
    levels = rms_envelope(ffmpeg, src, a.window)
    audible = [lv for lv in levels if lv > -90] or levels
    baseline = statistics.median(audible)
    cut = a.threshold if a.threshold is not None else baseline + a.sensitivity

    raw = find_moments(levels, a.window, cut, a.min_length, a.merge_gap)
    moments = []
    for s, e in raw:
        moments.append({"start": max(0.0, s - a.pre), "end": min(total, e + a.post), "peak_db": round(peak_db(levels, a.window, s, e), 1)})
    # Padding can create overlaps: merge them.
    moments.sort(key=lambda m: m["start"])
    merged = []
    for m in moments:
        if merged and m["start"] <= merged[-1]["end"]:
            merged[-1]["end"] = max(merged[-1]["end"], m["end"])
            merged[-1]["peak_db"] = max(merged[-1]["peak_db"], m["peak_db"])
        else:
            merged.append(dict(m))
    if a.top:
        merged = sorted(sorted(merged, key=lambda m: -m["peak_db"])[: a.top], key=lambda m: m["start"])

    report = {
        "source": str(src), "duration": round(total, 2), "baseline_db": round(baseline, 1),
        "threshold_db": round(cut, 1), "loudest_db": round(max(levels), 1),
        "moments": [{**m, "start": round(m["start"], 2), "end": round(m["end"], 2), "length": round(m["end"] - m["start"], 2)} for m in merged],
    }

    if a.export and merged:
        out = (a.out or src.with_name(src.stem + "_highlights")).resolve()
        if out == src.parent:
            sys.exit("Choose a separate --out folder so the source folder stays untouched.")
        out.mkdir(parents=True, exist_ok=True)
        for i, m in enumerate(report["moments"], 1):
            dst = out / f"{src.stem}_moment{i:02d}_{int(m['start'])}s{src.suffix if a.copy else '.mp4'}"
            if a.copy:
                cmd = [ffmpeg, "-y", "-v", "error", "-ss", str(m["start"]), "-i", str(src), "-t", str(m["length"]), "-c", "copy", str(dst)]
            else:
                cmd = [ffmpeg, "-y", "-v", "error", "-ss", str(m["start"]), "-i", str(src), "-t", str(m["length"]),
                       "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(dst)]
            subprocess.run(cmd, check=True)
            m["clip"] = str(dst)

    if a.json:
        print(json.dumps(report, indent=2))
        return
    print(f"{src.name}: {fmt_time(total)} long, baseline {report['baseline_db']} dB, threshold {report['threshold_db']} dB, loudest {report['loudest_db']} dB")
    if not merged:
        print("No moments crossed the threshold. Try a lower --sensitivity.")
        return
    for i, m in enumerate(report["moments"], 1):
        line = f"  {i:2d}. {fmt_time(m['start'])} -> {fmt_time(m['end'])}  ({m['length']:.1f}s, peak {m['peak_db']} dB)"
        print(line + (f"  -> {m['clip']}" if "clip" in m else ""))
    if math.isfinite(total) and not a.export:
        print("Add --export to cut these into clips.")


if __name__ == "__main__":
    main()
