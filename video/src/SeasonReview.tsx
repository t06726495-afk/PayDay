import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { AbsoluteFill } from "remotion";
import { Awards } from "./season/Awards";
import { Bracket } from "./season/Bracket";
import { FinalStandings } from "./season/FinalStandings";
import { Grades } from "./season/Grades";
import { PointsChart } from "./season/PointsChart";
import { SeasonIntro } from "./season/SeasonIntro";
import { TopSeed } from "./season/TopSeed";
import { TRANSITION } from "./theme";

const timing = linearTiming({ durationInFrames: TRANSITION });

// Scene lengths (frames): intro, standings, #1 seed, points, grades, awards, bracket.
export const SEASON_SCENES = [120, 270, 150, 270, 270, 240, 300];
export const SEASON_TOTAL = SEASON_SCENES.reduce((a, b) => a + b, 0) - (SEASON_SCENES.length - 1) * TRANSITION;

export const SeasonReview: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#07122b" }}>
    <TransitionSeries>
      <TransitionSeries.Sequence name="Intro" durationInFrames={120}>
        <SeasonIntro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={timing} />
      <TransitionSeries.Sequence name="Final standings" durationInFrames={270}>
        <FinalStandings />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
      <TransitionSeries.Sequence name="#1 seed" durationInFrames={150}>
        <TopSeed />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
      <TransitionSeries.Sequence name="Points for vs against" durationInFrames={270}>
        <PointsChart />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
      <TransitionSeries.Sequence name="Season grades" durationInFrames={270}>
        <Grades />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
      <TransitionSeries.Sequence name="Awards" durationInFrames={240}>
        <Awards />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={timing} />
      <TransitionSeries.Sequence name="Playoff bracket" durationInFrames={300}>
        <Bracket />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
