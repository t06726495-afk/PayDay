import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Badge } from "../components/Badge";
import { SceneTitle } from "../components/SceneTitle";
import { byRating, grade, rating, SeasonTeam } from "../season";
import { body, colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const gradeColor = (g: string) =>
  g.startsWith("A") ? colors.gold : g.startsWith("B") ? colors.up : g.startsWith("C") ? "#7fb2ff" : g === "D" ? "#ff9f43" : colors.down;

const Card: React.FC<{ t: SeasonTeam; delay: number }> = ({ t, delay }) => {
  const frame = useCurrentFrame();
  const r = rating(t);
  const g = grade(r);
  return (
    <div
      style={{
        background: colors.panel,
        borderRadius: 12,
        borderTop: `6px solid ${t.color}`,
        padding: "18px 22px",
        display: "flex",
        alignItems: "center",
        gap: 18,
        boxShadow: "0 14px 34px rgba(0,0,0,0.35)",
        scale: interpolate(frame, [delay, delay + 12], [0.7, 1], {
          ...clamp,
          easing: Easing.spring({ damping: 12 }),
          output: "perceptual-scale",
        }),
        opacity: interpolate(frame, [delay, delay + 6], [0, 1], clamp),
      }}
    >
      <Badge abbr={t.abbr} color={t.color} size={60} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 36, lineHeight: 1, color: "white" }}>{t.owner}</div>
        <div style={{ fontFamily: body, fontWeight: 500, fontSize: 21, color: colors.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {t.team}
        </div>
        <div style={{ fontFamily: body, fontWeight: 600, fontSize: 22, color: colors.muted, marginTop: 4 }}>
          {t.record} · Rating <span style={{ color: "white" }}>{Math.round(interpolate(frame, [delay, delay + 24], [0, r], clamp))}</span>
        </div>
      </div>
      <div style={{ fontFamily: display, fontWeight: 700, fontSize: 92, lineHeight: 1, color: gradeColor(g), minWidth: 110, textAlign: "center" }}>
        {g}
      </div>
    </div>
  );
};

export const Grades: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background accent="#2fd46b" />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.5} />
      {[0, 1, 2].map((row) => (
        <Sequence key={row} name={`Row ${row + 1} sound`} from={14 + row * 24} layout="none">
          <Audio src={staticFile("sfx/slam.ogg")} volume={0.4} />
        </Sequence>
      ))}
      <SceneTitle kicker="REPORT CARD" title="SEASON GRADES" />
      <div
        style={{
          position: "absolute",
          top: 118,
          right: 110,
          width: 520,
          textAlign: "right",
          fontFamily: body,
          fontWeight: 500,
          fontSize: 24,
          lineHeight: 1.3,
          color: colors.muted,
          opacity: interpolate(frame, [10, 20], [0, 1], clamp),
        }}
      >
        Rating out of 100: 60% win percentage, 40% points scored
      </div>
      <AbsoluteFill style={{ padding: "240px 110px 110px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gridTemplateRows: "repeat(3, 1fr)", gap: 24, height: "100%" }}>
          {byRating.map((t, i) => (
            <Card key={t.team} t={t} delay={14 + Math.floor(i / 4) * 24 + (i % 4) * 5} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
