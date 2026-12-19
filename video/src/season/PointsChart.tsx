import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Badge } from "../components/Badge";
import { SceneTitle } from "../components/SceneTitle";
import { fmt, season, SeasonTeam } from "../season";
import { body, colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const grow = Easing.bezier(0.33, 1, 0.68, 1);

// Bars start at zero so lengths compare honestly.
const TOP = 250;
const STEP = 60;
const BAR_X = 560;
const BAR_W = 960;
const MAX = 2200;
const PF_COLOR = colors.gold;
const PA_COLOR = "#ff6b6b";

const Row: React.FC<{ t: SeasonTeam; i: number }> = ({ t, i }) => {
  const frame = useCurrentFrame();
  const start = 16 + i * 5;
  const end = start + 40;
  const diff = t.pf - t.pa;
  const bar = (value: number, color: string, y: number) => (
    <div style={{ position: "absolute", left: BAR_X, top: y, height: 20, display: "flex", alignItems: "center" }}>
      <div
        style={{
          height: 20,
          width: interpolate(frame, [start, end], [0, (value / MAX) * BAR_W], { ...clamp, easing: grow }),
          background: color,
          borderRadius: "0 4px 4px 0",
        }}
      />
      <div
        style={{
          marginLeft: 10,
          fontFamily: display,
          fontWeight: 700,
          fontSize: 22,
          color,
          fontVariantNumeric: "tabular-nums",
          opacity: interpolate(frame, [end - 10, end], [0, 1], clamp),
        }}
      >
        {fmt(value)}
      </div>
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: TOP + i * STEP,
        height: 54,
        opacity: interpolate(frame, [start - 6, start], [0, 1], clamp),
      }}
    >
      <div style={{ position: "absolute", left: 110, top: 0, height: 54, width: 430, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 34, textAlign: "right", fontFamily: display, fontWeight: 700, fontSize: 28, color: colors.muted }}>{t.rank}</div>
        <Badge abbr={t.abbr} color={t.color} size={40} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: display, fontWeight: 700, fontSize: 28, lineHeight: 1, color: "white" }}>{t.owner}</div>
          <div style={{ fontFamily: body, fontWeight: 500, fontSize: 19, color: colors.muted, whiteSpace: "nowrap" }}>{t.team}</div>
        </div>
      </div>
      {bar(t.pf, PF_COLOR, 4)}
      {bar(t.pa, PA_COLOR, 30)}
      <div
        style={{
          position: "absolute",
          right: 110,
          top: 0,
          height: 54,
          width: 140,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          fontFamily: display,
          fontWeight: 700,
          fontSize: 32,
          color: diff >= 0 ? colors.up : colors.down,
          opacity: interpolate(frame, [end, end + 8], [0, 1], clamp),
        }}
      >
        {diff >= 0 ? "+" : "−"}
        {Math.abs(diff).toFixed(2)}
      </div>
    </div>
  );
};

export const PointsChart: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background accent="#d7263d" />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.5} />
      <SceneTitle kicker="SEASON TOTALS" title="POINTS FOR vs AGAINST" />

      {/* Legend */}
      <div
        style={{
          position: "absolute",
          top: TOP - 44,
          left: BAR_X,
          right: 110,
          display: "flex",
          alignItems: "center",
          gap: 30,
          fontFamily: body,
          fontWeight: 600,
          fontSize: 24,
          letterSpacing: 2,
          color: colors.muted,
          opacity: interpolate(frame, [8, 18], [0, 1], clamp),
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 22, height: 14, background: PF_COLOR, borderRadius: 3 }} /> POINTS FOR
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 22, height: 14, background: PA_COLOR, borderRadius: 3 }} /> POINTS AGAINST
        </span>
        <span style={{ marginLeft: "auto" }}>DIFFERENCE</span>
      </div>

      {season.teams.map((t, i) => (
        <Row key={t.team} t={t} i={i} />
      ))}
    </AbsoluteFill>
  );
};
