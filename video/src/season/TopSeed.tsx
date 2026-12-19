import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Badge } from "../components/Badge";
import { fewestAgainst, fmt, ordinal, pfRank, season, streakLength } from "../season";
import { body, colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = Easing.bezier(0.16, 1, 0.3, 1);

const Confetti: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = [colors.gold, "#ffffff", colors.red, "#ffe28a"];
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {new Array(80).fill(0).map((_, i) => {
        const delay = 20 + random(`d${i}`) * 30;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: random(`x${i}`) * 1920 + Math.sin((frame + i * 13) / 9) * 30,
              top: (frame - delay) * (7 + random(`s${i}`) * 9) - 60,
              width: 14,
              height: 24,
              background: palette[i % palette.length],
              rotate: `${frame * (4 + (i % 7)) + i * 40}deg`,
              opacity: frame < delay ? 0 : 0.9,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Stat: React.FC<{ label: string; value: string; sub: string; delay: number }> = ({ label, value, sub, delay }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        flex: 1,
        background: colors.panel,
        borderTop: `6px solid ${colors.gold}`,
        borderRadius: 10,
        padding: "20px 26px",
        opacity: interpolate(frame, [delay, delay + 8], [0, 1], clamp),
        translate: interpolate(frame, [delay, delay + 12], ["0px 50px", "0px 0px"], { ...clamp, easing: pop }),
      }}
    >
      <div style={{ fontFamily: body, fontWeight: 600, fontSize: 26, letterSpacing: 3, color: colors.muted }}>{label}</div>
      <div style={{ fontFamily: display, fontWeight: 700, fontSize: 72, lineHeight: 1.05, color: "white" }}>{value}</div>
      <div style={{ fontFamily: body, fontWeight: 600, fontSize: 28, color: colors.gold }}>{sub}</div>
    </div>
  );
};

export const TopSeed: React.FC = () => {
  const frame = useCurrentFrame();
  const t = season.teams[0];
  return (
    <AbsoluteFill>
      <Background accent={colors.gold} />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.5} />
      <Sequence name="Slam" from={10} layout="none">
        <Audio src={staticFile("sfx/slam.ogg")} volume={0.7} />
      </Sequence>
      <Sequence name="Fanfare" from={14} layout="none">
        <Audio src={staticFile("sfx/champ-sax.ogg")} volume={0.7} />
      </Sequence>
      <Confetti />

      <AbsoluteFill style={{ padding: "110px 110px 120px", flexDirection: "column", justifyContent: "center", gap: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 46 }}>
          <div
            style={{
              scale: interpolate(frame, [6, 18], [0, 1], { ...clamp, easing: Easing.spring({ damping: 10 }), output: "perceptual-scale" }),
            }}
          >
            <Badge abbr={t.abbr} color={t.color} size={250} />
          </div>
          <div
            style={{
              opacity: interpolate(frame, [10, 18], [0, 1], clamp),
              translate: interpolate(frame, [10, 22], ["120px 0px", "0px 0px"], { ...clamp, easing: pop }),
            }}
          >
            <div style={{ fontFamily: display, fontWeight: 700, fontSize: 48, letterSpacing: 10, color: colors.gold }}>
              #1 SEED · REGULAR SEASON
            </div>
            <div style={{ fontFamily: display, fontWeight: 700, fontSize: 170, lineHeight: 0.95, color: "white", fontStyle: "italic" }}>
              {t.owner.toUpperCase()}
            </div>
            <div style={{ fontFamily: body, fontWeight: 700, fontSize: 56, color: colors.muted }}>{t.team}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 26 }}>
          <Stat label="RECORD" value={t.record} sub="Best in the league" delay={30} />
          <Stat label="WIN STREAK" value={t.streak} sub={`${streakLength(t)} straight wins`} delay={36} />
          <Stat label="POINTS FOR" value={fmt(t.pf)} sub={`${ordinal(pfRank(t))} in the league`} delay={42} />
          <Stat
            label="POINTS AGAINST"
            value={fmt(t.pa)}
            sub={fewestAgainst.team === t.team ? "Fewest in the league" : "Allowed"}
            delay={48}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
