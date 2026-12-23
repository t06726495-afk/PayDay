---
name: gameplay-highlights
description: Find the highlights in a long gameplay or game-day recording (Xbox capture, Discord stream recording, screen recording) by scanning the audio for loudness spikes, then cut each moment into its own clip. Use when the user has a long game recording and wants the big plays, reactions or best moments pulled out before editing, or says "find the highlights", "cut this game down", "pull the clips".
---

# Gameplay highlights

Long recordings are mostly quiet stretches. The moments worth keeping are almost always the
loud ones: a crowd roar, a big hit, commentary getting excited, people yelling on voice chat.
This skill finds them from the audio alone. It is fast (a 3-hour file takes well under a minute)
and needs only ffmpeg. Nothing is uploaded anywhere.

Method adapted from [clipmine](https://github.com/appsmypass/clipmine) (MIT).

## Requirements

`ffmpeg` and `ffprobe` on PATH. In a fresh cloud container: `apt-get install -y ffmpeg`.
The ffmpeg bundled inside Remotion is stripped down and will not work for this.

## Workflow

1. **Check the file first.** `ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name -of compact <file>`.
   It must have an audio track.
2. **List moments without cutting anything:**
   `python3 .claude/skills/gameplay-highlights/scripts/find_highlights.py <file>`
   It prints the baseline loudness, the threshold, and each moment with start/end times.
3. **Tune before exporting.**
   - Too many moments: raise `--sensitivity` (default 8 dB above the baseline) or use `--top 10`.
   - Too few: lower `--sensitivity` (try 5-6).
   - Plays cut off at the start: raise `--pre` (default 10 s of build-up kept before each spike).
   - Separate spikes that belong to one play: raise `--merge-gap` (default 6 s).
4. **Export clips** into a separate folder (the source is never modified):
   `python3 .claude/skills/gameplay-highlights/scripts/find_highlights.py <file> --export --out <folder>`
   Re-encodes to H.264/AAC MP4 for frame-accurate cuts. `--copy` is instant but cuts snap to keyframes.
5. **Review before building on them.** Extract a frame from each clip
   (`ffmpeg -ss 2 -i clip.mp4 -frames:v 1 frame.png`) and look at it, or use the `watch` skill,
   so the user only gets real plays and not menu screens or replays.
6. Hand the chosen clips to the next step: `vertical-shorts` for 9:16, `captions-subtitles`,
   `audio-mixing`, a Remotion composition for broadcast-style graphics, then `platform-export`.

## Notes

- Loudness finds reactions, not plays. A great play with no reaction is missed; use `--sensitivity 5`
  and review, or ask the user for timestamps of plays they remember.
- Game music or menus that are louder than gameplay can trigger false moments; check the first few.
- `--json` prints machine-readable results for chaining into other steps.
- Large recordings (several GB) should stay out of git: GitHub rejects files over 100 MB.
  Keep raw footage and exported clips in the scratchpad or an ignored folder.
