import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Badge } from "../components/Badge";
import { SceneTitle } from "../components/SceneTitle";
import { fmt, hottest, mostAgainst, mostPoints, ordinal, pfRank, season, SeasonTeam, streakLength } from "../season";
import { body, colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Award = { tag: string; team: SeasonTeam; stat: string; detail: string };

const leader = season.teams[0];
const awards: Award[] = [
  { tag: "BEST RECORD", team: leader, stat: leader.record, detail: `${streakLength(leader)} straight wins to finish the season` },
  { tag: "MOST POINTS", team: mostPoints, stat: fmt(mostPoints.pf), detail: `${mostPoints.record} and the league's highest-scoring team` },
  {
    tag: "MOST POINTS AGAINST",
    team: mostAgainst,
    stat: fmt(mostAgainst.pa),
    detail: `Scored the ${ordinal(pfRank(mostAgainst))}-most points but finished ${mostAgainst.record}`,
  },
  { tag: "HOTTEST FINISH", team: hottest, stat: `${streakLength(hottest)} STRAIGHT`, detail: `Won the last ${streakLength(hottest)} to grab the #${hottest.rank} seed` },
];

const Card: React.FC<{ a: Award; delay: number }> = ({ a, delay }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        background: colors.panel,
        borderRadius: 12,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
        opacity: interpolate(frame, [delay, delay + 8], [0, 1], clamp),
        scale: interpolate(frame, [delay, delay + 12], [0.85, 1], {
          ...clamp,
          easing: Easing.spring({ damping: 14 }),
          output: "perceptual-scale",
        }),
      }}
    >
      <div style={{ background: colors.gold, color: colors.navy, fontFamily: display, fontWeight: 700, fontSize: 34, letterSpacing: 4, padding: "8px 28px" }}>
        {a.tag}
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 26, padding: "18px 28px" }}>
        <Badge abbr={a.team.abbr} color={a.team.color} size={110} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: display, fontWeight: 700, fontSize: 64, lineHeight: 1, color: "white" }}>{a.stat}</div>
          <div style={{ fontFamily: display, fontWeight: 700, fontSize: 36, color: colors.gold, marginTop: 4 }}>
            {a.team.owner} <span style={{ fontFamily: body, fontWeight: 600, fontSize: 28, color: colors.muted }}>· {a.team.team}</span>
          </div>
          <div style={{ fontFamily: body, fontWeight: 500, fontSize: 30, color: colors.muted, marginTop: 4 }}>{a.detail}</div>
        </div>
      </div>
    </div>
  );
};

export const Awards: React.FC = () => {
  return (
    <AbsoluteFill>
      <Background accent={colors.gold} />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.5} />
      {awards.map((a, i) => (
        <Sequence key={a.tag} name={`${a.tag} sound`} from={12 + i * 30} layout="none">
          <Audio src={staticFile("sfx/slam.ogg")} volume={0.45} />
        </Sequence>
      ))}
      <SceneTitle kicker={String(season.season)} title="SEASON AWARDS" />
      <AbsoluteFill style={{ padding: "240px 110px 110px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 30, height: "100%" }}>
          {awards.map((a, i) => (
            <Card key={a.tag} a={a} delay={12 + i * 30} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
