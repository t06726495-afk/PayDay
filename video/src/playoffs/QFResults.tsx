import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Badge } from "../components/Badge";
import { SceneTitle } from "../components/SceneTitle";
import { playoffs, QFResult } from "../playoffs";
import { byName, fmt } from "../season";
import { body, colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Side: React.FC<{ name: string; score: number; won: boolean; delay: number }> = ({ name, score, won, delay }) => {
  const frame = useCurrentFrame();
  const t = byName(name);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: won ? 1 : interpolate(frame, [delay + 30, delay + 40], [1, 0.5], clamp) }}>
      <div style={{ width: 44, fontFamily: display, fontWeight: 700, fontSize: 40, color: colors.muted, textAlign: "center" }}>{t.rank}</div>
      <Badge abbr={t.abbr} color={t.color} size={70} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 48, lineHeight: 1, color: "white" }}>{t.owner}</div>
        <div style={{ fontFamily: body, fontWeight: 600, fontSize: 26, color: colors.muted }}>{t.team}</div>
      </div>
      <div
        style={{
          fontFamily: display,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: 3,
          padding: "6px 16px",
          borderRadius: 6,
          color: won ? colors.navy : "white",
          background: won ? colors.gold : "rgba(255,77,77,0.75)",
          opacity: interpolate(frame, [delay + 30, delay + 38], [0, 1], clamp),
          scale: interpolate(frame, [delay + 30, delay + 40], [0.5, 1], {
            ...clamp,
            easing: Easing.spring({ damping: 11 }),
            output: "perceptual-scale",
          }),
        }}
      >
        {won ? "ADVANCES" : "ELIMINATED"}
      </div>
      <div style={{ width: 230, textAlign: "right", fontFamily: display, fontWeight: 700, fontSize: 72, color: won ? colors.gold : "white", fontVariantNumeric: "tabular-nums" }}>
        {fmt(interpolate(frame, [delay + 4, delay + 30], [0, score], { ...clamp, easing: Easing.out(Easing.cubic) }))}
      </div>
    </div>
  );
};

const Card: React.FC<{ g: QFResult; delay: number }> = ({ g, delay }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        background: colors.panel,
        borderLeft: `10px solid ${colors.gold}`,
        borderRadius: 12,
        padding: "18px 40px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
        opacity: interpolate(frame, [delay, delay + 10], [0, 1], clamp),
        translate: interpolate(frame, [delay, delay + 14], ["0px 60px", "0px 0px"], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
      }}
    >
      <Side name={g.winner} score={g.winnerScore} won delay={delay} />
      <div style={{ height: 2, background: "rgba(255,255,255,0.12)" }} />
      <Side name={g.loser} score={g.loserScore} won={false} delay={delay} />
      <div style={{ fontFamily: body, fontWeight: 600, fontSize: 26, color: colors.muted, textAlign: "right", opacity: interpolate(frame, [delay + 36, delay + 46], [0, 1], clamp) }}>
        Won by {fmt(g.winnerScore - g.loserScore)}
      </div>
    </div>
  );
};

export const QFResults: React.FC = () => {
  const qf = playoffs.quarterfinals;
  return (
    <AbsoluteFill>
      <Background accent="#d7263d" />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.5} />
      {qf.games.map((g, i) => (
        <Sequence key={g.winner} name={`${g.winner} result sound`} from={10 + i * 40 + 30} layout="none">
          <Audio src={staticFile("sfx/slam.ogg")} volume={0.5} />
        </Sequence>
      ))}
      <SceneTitle kicker={`WEEK ${qf.week}`} title="QUARTERFINAL RESULTS" />
      <AbsoluteFill style={{ padding: "250px 110px 110px", flexDirection: "column", justifyContent: "center", gap: 36 }}>
        {qf.games.map((g, i) => (
          <Card key={g.winner} g={g} delay={10 + i * 40} />
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
