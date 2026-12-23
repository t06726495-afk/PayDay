import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Interactive, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Badge } from "../components/Badge";
import { edges, playoffs, SemiSide, Starter } from "../playoffs";
import { byName, fmt } from "../season";
import { body, colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = Easing.bezier(0.16, 1, 0.3, 1);
const grow = Easing.bezier(0.33, 1, 0.68, 1);

const CENTER = 960;
const POS_W = 130;
const VALUE_W = 86;
const BAR_MAX = 230;
const ROWS_TOP = 420;
const ROW_STEP = 52;

const allProj = playoffs.semifinals.games.flatMap((g) => [...g.top.lineup, ...g.bottom.lineup].map((s) => s.proj));
const MAX_PROJ = Math.max(...allProj);

const Header: React.FC<{ s: SemiSide; side: "left" | "right" }> = ({ s, side }) => {
  const frame = useCurrentFrame();
  const t = byName(s.team);
  const left = side === "left";
  return (
    <div
      style={{
        position: "absolute",
        top: 215,
        [left ? "left" : "right"]: 110,
        width: 700,
        display: "flex",
        flexDirection: left ? "row" : "row-reverse",
        alignItems: "center",
        gap: 24,
        opacity: interpolate(frame, [4, 12], [0, 1], clamp),
        translate: interpolate(frame, [4, 18], [left ? "-120px 0px" : "120px 0px", "0px 0px"], { ...clamp, easing: pop }),
      }}
    >
      <Badge abbr={t.abbr} color={t.color} size={110} />
      <div style={{ textAlign: left ? "left" : "right" }}>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: colors.gold }}>#{s.seed} SEED</div>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 66, lineHeight: 1, color: "white" }}>{t.owner.toUpperCase()}</div>
        <div style={{ fontFamily: body, fontWeight: 600, fontSize: 28, color: colors.muted }}>
          {t.team} · <span style={{ color: "white" }}>PROJ {fmt(interpolate(frame, [20, 60], [0, s.proj], { ...clamp, easing: Easing.out(Easing.cubic) }))}</span>
        </div>
      </div>
    </div>
  );
};

const PlayerCell: React.FC<{ s: Starter; side: "left" | "right"; better: boolean; start: number }> = ({ s, side, better, start }) => {
  const frame = useCurrentFrame();
  const left = side === "left";
  const barColor = better ? colors.gold : "rgba(183,195,222,0.45)";
  const len = (s.proj / MAX_PROJ) * BAR_MAX;
  return (
    <>
      {/* Name */}
      <div
        style={{
          position: "absolute",
          [left ? "right" : "left"]: CENTER + POS_W / 2 + VALUE_W + BAR_MAX + 30,
          [left ? "left" : "right"]: 110,
          top: 0,
          height: ROW_STEP - 6,
          display: "flex",
          alignItems: "center",
          justifyContent: left ? "flex-end" : "flex-start",
          gap: 10,
          fontFamily: body,
          fontWeight: 700,
          fontSize: 30,
          color: better ? "white" : colors.muted,
          whiteSpace: "nowrap",
        }}
      >
        {left ? null : <span style={{ fontWeight: 500, fontSize: 22, color: colors.muted }}>{s.team}</span>}
        {s.status ? (
          <span style={{ fontFamily: display, fontSize: 18, fontWeight: 700, color: "white", background: colors.red, borderRadius: 4, padding: "0 6px" }}>{s.status}</span>
        ) : null}
        <span>{s.player}</span>
        {left ? <span style={{ fontWeight: 500, fontSize: 22, color: colors.muted }}>{s.team}</span> : null}
      </div>
      {/* Bar growing outward from the center */}
      <div
        style={{
          position: "absolute",
          top: 12,
          height: ROW_STEP - 30,
          [left ? "right" : "left"]: CENTER + POS_W / 2 + VALUE_W + 10,
          width: interpolate(frame, [start, start + 24], [0, len], { ...clamp, easing: grow }),
          background: barColor,
          borderRadius: left ? "4px 0 0 4px" : "0 4px 4px 0",
        }}
      />
      {/* Value next to the position label */}
      <div
        style={{
          position: "absolute",
          top: 0,
          height: ROW_STEP - 6,
          [left ? "right" : "left"]: CENTER + POS_W / 2 + 6,
          width: VALUE_W,
          display: "flex",
          alignItems: "center",
          justifyContent: left ? "flex-end" : "flex-start",
          fontFamily: display,
          fontWeight: 700,
          fontSize: 30,
          color: better ? colors.gold : colors.muted,
          fontVariantNumeric: "tabular-nums",
          opacity: interpolate(frame, [start + 12, start + 22], [0, 1], clamp),
        }}
      >
        {fmt(s.proj)}
      </div>
    </>
  );
};

export const TaleOfTape: React.FC<{ game: number }> = ({ game }) => {
  const frame = useCurrentFrame();
  const g = playoffs.semifinals.games[game];
  const e = edges(g);
  const topT = byName(g.top.team);
  const botT = byName(g.bottom.team);
  const endRows = 40 + g.top.lineup.length * 6 + 24;

  return (
    <AbsoluteFill>
      <Background accent={topT.color} />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.5} />
      <Sequence name="Versus slam" from={8} layout="none">
        <Audio src={staticFile("sfx/slam.ogg")} volume={0.6} />
      </Sequence>

      {/* Title */}
      <AbsoluteFill style={{ padding: "80px 110px" }}>
        <div style={{ display: "flex", alignSelf: "center", clipPath: `inset(0 ${interpolate(frame, [0, 14], [100, 0], { ...clamp, easing: pop })}% 0 0)` }}>
          <Interactive.Div name="Kicker" style={{ background: colors.red, color: "white", fontFamily: display, fontWeight: 700, fontSize: 34, letterSpacing: 4, padding: "6px 22px", display: "flex", alignItems: "center" }}>
            SEMIFINAL
          </Interactive.Div>
          <Interactive.Div name="Title" style={{ background: "white", color: colors.navy, fontFamily: display, fontWeight: 700, fontSize: 52, letterSpacing: 3, padding: "0 28px" }}>
            TALE OF THE TAPE
          </Interactive.Div>
        </div>
      </AbsoluteFill>

      <Header s={g.top} side="left" />
      <Header s={g.bottom} side="right" />

      {/* VS + win probability */}
      <div style={{ position: "absolute", top: 225, left: CENTER - 90, width: 180, textAlign: "center" }}>
        <div
          style={{
            fontFamily: display,
            fontWeight: 700,
            fontSize: 72,
            fontStyle: "italic",
            color: colors.gold,
            scale: interpolate(frame, [8, 18], [2.5, 1], { ...clamp, easing: pop, output: "perceptual-scale" }),
            opacity: interpolate(frame, [8, 12], [0, 1], clamp),
          }}
        >
          VS
        </div>
      </div>
      <div style={{ position: "absolute", top: 350, left: 110, right: 110, opacity: interpolate(frame, [20, 28], [0, 1], clamp) }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: display, fontWeight: 700, fontSize: 26, color: "white", marginBottom: 6 }}>
          <span>{g.top.winPct}% TO WIN</span>
          <span style={{ fontFamily: body, fontWeight: 600, color: colors.muted, letterSpacing: 2 }}>YAHOO WIN PROBABILITY</span>
          <span>{g.bottom.winPct}% TO WIN</span>
        </div>
        <div style={{ height: 14, borderRadius: 7, overflow: "hidden", display: "flex", background: "rgba(255,255,255,0.1)" }}>
          <div style={{ width: `${interpolate(frame, [24, 54], [50, g.top.winPct], { ...clamp, easing: grow })}%`, background: topT.color }} />
          <div style={{ flex: 1, background: botT.color }} />
        </div>
      </div>

      {/* Lineup rows */}
      {g.top.lineup.map((s, i) => {
        const o = g.bottom.lineup[i];
        const start = 40 + i * 6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: ROWS_TOP + i * ROW_STEP,
              height: ROW_STEP - 6,
              opacity: interpolate(frame, [start - 6, start], [0, 1], clamp),
            }}
          >
            <div
              style={{
                position: "absolute",
                left: CENTER - POS_W / 2,
                width: POS_W,
                top: 0,
                height: ROW_STEP - 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(3,8,22,0.85)",
                borderRadius: 6,
                fontFamily: display,
                fontWeight: 700,
                fontSize: 24,
                letterSpacing: 2,
                color: "white",
              }}
            >
              {s.pos}
            </div>
            <PlayerCell s={s} side="left" better={s.proj > o.proj} start={start} />
            <PlayerCell s={o} side="right" better={o.proj > s.proj} start={start} />
          </div>
        );
      })}

      {/* Position edges summary */}
      <div
        style={{
          position: "absolute",
          top: ROWS_TOP + g.top.lineup.length * ROW_STEP + 8,
          left: 110,
          right: 110,
          textAlign: "center",
          fontFamily: display,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 3,
          color: colors.gold,
          opacity: interpolate(frame, [endRows, endRows + 10], [0, 1], clamp),
        }}
      >
        PROJECTED EDGE BY POSITION: {topT.owner.toUpperCase()} {e.top} · {botT.owner.toUpperCase()} {e.bottom}
      </div>
    </AbsoluteFill>
  );
};
