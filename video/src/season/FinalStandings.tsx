import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Badge } from "../components/Badge";
import { SceneTitle } from "../components/SceneTitle";
import { fmt, season, SeasonTeam } from "../season";
import { body, colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TOP = 250;
const ROW = 54;
const STEP = 60;
const LINE_GAP = 22; // space for the playoff line below the last playoff seed

const cols = { record: 150, pf: 180, pa: 180, streak: 120 };

const Row: React.FC<{ t: SeasonTeam; i: number }> = ({ t, i }) => {
  const frame = useCurrentFrame();
  const enter = 8 + i * 4;
  const inPlayoffs = t.rank <= season.playoffTeams;
  const bye = t.rank <= season.byes;
  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        right: 110,
        top: TOP + i * STEP + (inPlayoffs ? 0 : LINE_GAP),
        height: ROW,
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "0 22px",
        borderRadius: 8,
        background: t.rank === 1 ? "rgba(245,197,66,0.25)" : colors.panel,
        borderLeft: `8px solid ${t.color}`,
        opacity: interpolate(frame, [enter, enter + 8], [inPlayoffs ? 0 : 0, inPlayoffs ? 1 : 0.72], clamp),
        translate: interpolate(frame, [enter, enter + 12], ["-80px 0px", "0px 0px"], {
          ...clamp,
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
      }}
    >
      <div style={{ width: 50, textAlign: "center", fontFamily: display, fontWeight: 700, fontSize: 38, color: t.rank === 1 ? colors.gold : "white" }}>
        {t.rank}
      </div>
      <Badge abbr={t.abbr} color={t.color} size={42} />
      <div style={{ flex: 1, display: "flex", alignItems: "baseline", gap: 14, minWidth: 0 }}>
        <span style={{ fontFamily: body, fontWeight: 700, fontSize: 34, color: "white", whiteSpace: "nowrap" }}>{t.team}</span>
        <span style={{ fontFamily: body, fontWeight: 500, fontSize: 26, color: colors.muted }}>{t.owner}</span>
        {bye ? (
          <span
            style={{
              fontFamily: display,
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: 2,
              color: colors.navy,
              background: colors.gold,
              borderRadius: 20,
              padding: "2px 12px",
              alignSelf: "center",
            }}
          >
            FIRST-ROUND BYE
          </span>
        ) : null}
      </div>
      <div style={{ width: cols.record, textAlign: "right", fontFamily: display, fontWeight: 700, fontSize: 34, color: "white" }}>{t.record}</div>
      <div style={{ width: cols.pf, textAlign: "right", fontFamily: display, fontWeight: 700, fontSize: 34, color: colors.gold, fontVariantNumeric: "tabular-nums" }}>
        {fmt(t.pf)}
      </div>
      <div style={{ width: cols.pa, textAlign: "right", fontFamily: display, fontWeight: 700, fontSize: 34, color: "#ff8a8a", fontVariantNumeric: "tabular-nums" }}>
        {fmt(t.pa)}
      </div>
      <div
        style={{
          width: cols.streak,
          textAlign: "right",
          fontFamily: display,
          fontWeight: 700,
          fontSize: 32,
          color: t.streak.startsWith("W") ? colors.up : colors.down,
        }}
      >
        {t.streak}
      </div>
    </div>
  );
};

export const FinalStandings: React.FC = () => {
  const frame = useCurrentFrame();
  const lineY = TOP + season.playoffTeams * STEP + LINE_GAP / 2 - 6;
  const lineAt = 8 + season.playoffTeams * 4 + 10;
  return (
    <AbsoluteFill>
      <Background accent="#1f4fd6" />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.5} />
      <SceneTitle kicker="FINAL" title="REGULAR SEASON STANDINGS" />

      {/* Column labels */}
      <div
        style={{
          position: "absolute",
          top: TOP - 38,
          right: 132,
          display: "flex",
          gap: 18,
          fontFamily: body,
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: 3,
          color: colors.muted,
          opacity: interpolate(frame, [8, 18], [0, 1], clamp),
        }}
      >
        <div style={{ width: cols.record, textAlign: "right" }}>RECORD</div>
        <div style={{ width: cols.pf, textAlign: "right" }}>POINTS FOR</div>
        <div style={{ width: cols.pa, textAlign: "right" }}>POINTS AGAINST</div>
        <div style={{ width: cols.streak, textAlign: "right" }}>STREAK</div>
      </div>

      {season.teams.map((t, i) => (
        <Row key={t.team} t={t} i={i} />
      ))}

      {/* Playoff cut line */}
      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: lineY,
          height: 12,
          display: "flex",
          alignItems: "center",
          gap: 16,
          opacity: interpolate(frame, [lineAt, lineAt + 6], [0, 1], clamp),
        }}
      >
        <div
          style={{
            height: 3,
            flex: 1,
            background: colors.gold,
            scale: `${interpolate(frame, [lineAt, lineAt + 16], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) })} 1`,
            transformOrigin: "left center",
          }}
        />
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 20, letterSpacing: 4, color: colors.gold }}>
          PLAYOFF LINE
        </div>
      </div>
    </AbsoluteFill>
  );
};
