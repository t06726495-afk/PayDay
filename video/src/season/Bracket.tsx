import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Interactive, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Badge } from "../components/Badge";
import { byName, fmt, season, SeasonTeam } from "../season";
import { body, colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = Easing.bezier(0.16, 1, 0.3, 1);

const ROW_H = 76;
const QF_X = 110;
const QF_W = 600;
const SF_X = 800;
const SF_W = 520;
const F_X = 1410;
const F_W = 400;

const qf = season.quarterfinals;
const [gameA, gameB] = qf.games;

// Box positions (top y of each two-row box).
const QF_A_Y = 300;
const QF_B_Y = 650;
const SF_1_Y = 230;
const SF_2_Y = 720;
const F_Y = 470;

const Box: React.FC<{ x: number; y: number; w: number; delay: number; children: React.ReactNode; gold?: boolean }> = ({
  x,
  y,
  w,
  delay,
  children,
  gold,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        borderRadius: 12,
        overflow: "hidden",
        background: colors.panel,
        border: `3px solid ${gold ? colors.gold : "rgba(255,255,255,0.18)"}`,
        boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
        opacity: interpolate(frame, [delay, delay + 8], [0, 1], clamp),
        translate: interpolate(frame, [delay, delay + 14], ["0px 40px", "0px 0px"], { ...clamp, easing: pop }),
      }}
    >
      {children}
    </div>
  );
};

const TeamRow: React.FC<{ t: SeasonTeam; right?: string; rightLabel?: string; divider?: boolean }> = ({ t, right, rightLabel, divider }) => (
  <div
    style={{
      height: ROW_H,
      display: "flex",
      alignItems: "center",
      gap: 16,
      padding: "0 20px",
      borderTop: divider ? "2px solid rgba(255,255,255,0.12)" : "none",
    }}
  >
    <div style={{ width: 30, fontFamily: display, fontWeight: 700, fontSize: 30, color: colors.muted, textAlign: "center" }}>{t.rank}</div>
    <Badge abbr={t.abbr} color={t.color} size={48} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: display, fontWeight: 700, fontSize: 34, lineHeight: 1, color: "white" }}>{t.owner}</div>
      <div style={{ fontFamily: body, fontWeight: 500, fontSize: 20, color: colors.muted, whiteSpace: "nowrap" }}>
        {t.team} · {t.record}
      </div>
    </div>
    {right ? (
      <div style={{ textAlign: "right" }}>
        <div style={{ fontFamily: body, fontWeight: 600, fontSize: 17, letterSpacing: 2, color: colors.muted }}>{rightLabel}</div>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 32, color: colors.gold }}>{right}</div>
      </div>
    ) : null}
  </div>
);

const WinnerRow: React.FC<{ a: SeasonTeam; b: SeasonTeam }> = ({ a, b }) => (
  <div
    style={{
      height: ROW_H,
      display: "flex",
      alignItems: "center",
      gap: 16,
      padding: "0 20px",
      borderTop: "2px solid rgba(255,255,255,0.12)",
    }}
  >
    <div style={{ width: 30 }} />
    <div style={{ display: "flex" }}>
      <Badge abbr={a.abbr} color={a.color} size={40} />
      <div style={{ marginLeft: -12 }}>
        <Badge abbr={b.abbr} color={b.color} size={40} />
      </div>
    </div>
    <div style={{ fontFamily: body, fontWeight: 600, fontSize: 26, color: colors.muted }}>
      Winner of #{a.rank} {a.owner} vs #{b.rank} {b.owner}
    </div>
  </div>
);

// An elbow connector drawn on with stroke-dashoffset.
const Connector: React.FC<{ d: string; from: number }> = ({ d, from }) => {
  const frame = useCurrentFrame();
  return (
    <path
      d={d}
      pathLength={1}
      fill="none"
      stroke={colors.gold}
      strokeWidth={4}
      strokeDasharray={1}
      strokeDashoffset={interpolate(frame, [from, from + 20], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) })}
    />
  );
};

const elbow = (x1: number, y1: number, x2: number, y2: number) => {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} H ${mx} V ${y2} H ${x2}`;
};

export const Bracket: React.FC = () => {
  const frame = useCurrentFrame();
  const aHigh = byName(gameA.high);
  const aLow = byName(gameA.low);
  const bHigh = byName(gameB.high);
  const bLow = byName(gameB.low);
  const seed1 = byName(gameA.winnerPlays);
  const seed2 = byName(gameB.winnerPlays);

  return (
    <AbsoluteFill>
      <Background accent="#6b4bc4" />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.5} />
      <Sequence name="Final slam" from={110} layout="none">
        <Audio src={staticFile("sfx/slam.ogg")} volume={0.6} />
      </Sequence>

      {/* Header */}
      <AbsoluteFill style={{ padding: "90px 110px" }}>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            clipPath: `inset(0 ${interpolate(frame, [0, 14], [100, 0], { ...clamp, easing: pop })}% 0 0)`,
          }}
        >
          <Interactive.Div
            name="Kicker"
            style={{ background: colors.red, color: "white", fontFamily: display, fontWeight: 700, fontSize: 40, letterSpacing: 4, padding: "8px 26px", display: "flex", alignItems: "center" }}
          >
            PLAYOFFS
          </Interactive.Div>
          <Interactive.Div
            name="Title"
            style={{ background: "white", color: colors.navy, fontFamily: display, fontWeight: 700, fontSize: 64, letterSpacing: 3, padding: "0 34px" }}
          >
            THE ROAD TO THE TITLE
          </Interactive.Div>
        </div>
      </AbsoluteFill>

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <Connector d={elbow(QF_X + QF_W, QF_A_Y + ROW_H, SF_X, SF_1_Y + ROW_H * 1.5)} from={40} />
        <Connector d={elbow(QF_X + QF_W, QF_B_Y + ROW_H, SF_X, SF_2_Y + ROW_H * 1.5)} from={46} />
        <Connector d={elbow(SF_X + SF_W, SF_1_Y + ROW_H, F_X, F_Y + ROW_H)} from={84} />
        <Connector d={elbow(SF_X + SF_W, SF_2_Y + ROW_H, F_X, F_Y + ROW_H)} from={90} />
      </svg>

      {/* Quarterfinals */}
      <Box x={QF_X} y={QF_A_Y} w={QF_W} delay={14}>
        <TeamRow t={aHigh} right={fmt(gameA.highProj)} rightLabel="PROJ" />
        <TeamRow t={aLow} right={fmt(gameA.lowProj)} rightLabel="PROJ" divider />
      </Box>
      <Box x={QF_X} y={QF_B_Y} w={QF_W} delay={22}>
        <TeamRow t={bHigh} right={fmt(gameB.highProj)} rightLabel="PROJ" />
        <TeamRow t={bLow} right={fmt(gameB.lowProj)} rightLabel="PROJ" divider />
      </Box>

      {/* Semifinals: byes waiting */}
      <Box x={SF_X} y={SF_1_Y} w={SF_W} delay={56} gold>
        <TeamRow t={seed1} right="BYE" rightLabel="ROUND 1" />
        <WinnerRow a={aHigh} b={aLow} />
      </Box>
      <Box x={SF_X} y={SF_2_Y} w={SF_W} delay={62} gold>
        <TeamRow t={seed2} right="BYE" rightLabel="ROUND 1" />
        <WinnerRow a={bHigh} b={bLow} />
      </Box>

      {/* Final */}
      <Box x={F_X} y={F_Y} w={F_W} delay={106} gold>
        <div style={{ height: ROW_H * 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(180deg, rgba(245,197,66,0.25), rgba(245,197,66,0.05))" }}>
          <svg width={70} height={70} viewBox="0 0 64 64">
            <path d="M18 8 H46 V22 C46 32 40 38 32 38 C24 38 18 32 18 22 Z" fill={colors.gold} />
            <path d="M18 12 H8 C8 22 12 26 18 26 M46 12 H56 C56 22 52 26 46 26" fill="none" stroke={colors.gold} strokeWidth={4} />
            <rect x={29} y={38} width={6} height={10} fill={colors.gold} />
            <rect x={20} y={48} width={24} height={8} rx={2} fill={colors.gold} />
          </svg>
          <div style={{ fontFamily: display, fontWeight: 700, fontSize: 44, letterSpacing: 4, color: "white" }}>CHAMPIONSHIP</div>
        </div>
      </Box>

      {/* Round labels */}
      {[
        { x: QF_X, w: QF_W, label: `QUARTERFINALS · WEEK ${qf.week}`, at: 14 },
        { x: SF_X, w: SF_W, label: `SEMIFINALS · WEEK ${qf.week + 1}`, at: 56 },
        { x: F_X, w: F_W, label: `FINAL · WEEK ${qf.week + 2}`, at: 106 },
      ].map((c) => (
        <div
          key={c.label}
          style={{
            position: "absolute",
            left: c.x,
            width: c.w,
            top: 900,
            textAlign: "center",
            fontFamily: display,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: 4,
            color: colors.gold,
            opacity: interpolate(frame, [c.at, c.at + 10], [0, 1], clamp),
          }}
        >
          {c.label}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: QF_X,
          width: QF_W,
          top: 942,
          textAlign: "center",
          fontFamily: body,
          fontWeight: 500,
          fontSize: 22,
          color: colors.muted,
          opacity: interpolate(frame, [30, 40], [0, 1], clamp),
        }}
      >
        PROJ = Yahoo projected score. Games not played yet.
      </div>

      <AbsoluteFill style={{ alignItems: "flex-end", padding: "104px 110px", pointerEvents: "none" }}>
        <Interactive.Div
          name="Sign-off"
          style={{ fontFamily: display, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: colors.gold, opacity: interpolate(frame, [180, 200], [0, 1], clamp) }}
        >
          GOOD LUCK IN THE PLAYOFFS
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
