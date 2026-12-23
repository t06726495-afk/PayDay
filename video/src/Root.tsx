import "./index.css";
import { Composition, Folder } from "remotion";
import { countdown } from "./data";
import { PowerRankings, TOTAL_FRAMES } from "./PowerRankings";
import { FULL_TOTAL_FRAMES, PowerRankingsFull } from "./PowerRankingsFull";
import { BoardShift } from "./scenes/BoardShift";
import { FinalBoard } from "./scenes/FinalBoard";
import { Headlines } from "./scenes/Headlines";
import { Intro } from "./scenes/Intro";
import { Pyramid } from "./scenes/Pyramid";
import { Awards } from "./season/Awards";
import { Bracket } from "./season/Bracket";
import { FinalStandings } from "./season/FinalStandings";
import { Grades } from "./season/Grades";
import { PointsChart } from "./season/PointsChart";
import { SeasonIntro } from "./season/SeasonIntro";
import { TopSeed } from "./season/TopSeed";
import { SEASON_TOTAL, SeasonReview } from "./SeasonReview";
import { PlayoffSemis, SEMIS_TOTAL } from "./PlayoffSemis";
import { PlayoffIntro } from "./playoffs/PlayoffIntro";
import { QFResults } from "./playoffs/QFResults";
import { SemiBracket } from "./playoffs/SemiBracket";
import { TaleOfTape } from "./playoffs/TaleOfTape";
import { RankReveal } from "./scenes/RankReveal";
import { Scoreboard } from "./scenes/Scoreboard";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Default: ~30s short format */}
      <Composition
        id="PowerRankings"
        component={PowerRankings}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      {/* Long format: one reveal per team (needs blurbs in league.json) */}
      <Composition
        id="PowerRankingsFull"
        component={PowerRankingsFull}
        durationInFrames={FULL_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      {/* Playoffs: semifinal preview */}
      <Composition id="PlayoffSemis" component={PlayoffSemis} durationInFrames={SEMIS_TOTAL} fps={30} width={1920} height={1080} />
      <Folder name="Playoff-Scenes">
        <Composition id="PlayoffIntro" component={PlayoffIntro} durationInFrames={120} fps={30} width={1920} height={1080} />
        <Composition id="QFResults" component={QFResults} durationInFrames={240} fps={30} width={1920} height={1080} />
        <Composition id="SemiBracket" component={SemiBracket} durationInFrames={270} fps={30} width={1920} height={1080} />
        <Composition id="TaleOfTape" component={TaleOfTape} durationInFrames={360} fps={30} width={1920} height={1080} defaultProps={{ game: 0 }} />
      </Folder>
      {/* End-of-season review */}
      <Composition id="SeasonReview" component={SeasonReview} durationInFrames={SEASON_TOTAL} fps={30} width={1920} height={1080} />
      <Folder name="Season-Scenes">
        <Composition id="SeasonIntro" component={SeasonIntro} durationInFrames={120} fps={30} width={1920} height={1080} />
        <Composition id="FinalStandings" component={FinalStandings} durationInFrames={270} fps={30} width={1920} height={1080} />
        <Composition id="TopSeed" component={TopSeed} durationInFrames={150} fps={30} width={1920} height={1080} />
        <Composition id="PointsChart" component={PointsChart} durationInFrames={270} fps={30} width={1920} height={1080} />
        <Composition id="Grades" component={Grades} durationInFrames={270} fps={30} width={1920} height={1080} />
        <Composition id="Awards" component={Awards} durationInFrames={240} fps={30} width={1920} height={1080} />
        <Composition id="Bracket" component={Bracket} durationInFrames={300} fps={30} width={1920} height={1080} />
      </Folder>
      {/* Standings pyramid: one tier per record */}
      <Composition id="Pyramid" component={Pyramid} durationInFrames={300} fps={30} width={1920} height={1080} />
      <Folder name="Scenes">
        <Composition id="Intro" component={Intro} durationInFrames={90} fps={30} width={1920} height={1080} />
        <Composition id="Scoreboard" component={Scoreboard} durationInFrames={210} fps={30} width={1920} height={1080} />
        <Composition id="BoardShift" component={BoardShift} durationInFrames={390} fps={30} width={1920} height={1080} />
        <Composition id="Headlines" component={Headlines} durationInFrames={270} fps={30} width={1920} height={1080} />
        <Composition
          id="RankReveal"
          component={RankReveal}
          durationInFrames={135}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ team: countdown[0], top: false }}
        />
        <Composition
          id="NumberOne"
          component={RankReveal}
          durationInFrames={210}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ team: countdown[countdown.length - 1], top: true }}
        />
        <Composition id="FinalBoard" component={FinalBoard} durationInFrames={180} fps={30} width={1920} height={1080} />
      </Folder>
    </>
  );
};
