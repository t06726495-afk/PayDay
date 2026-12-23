import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { AbsoluteFill } from "remotion";
import { PlayoffIntro } from "./playoffs/PlayoffIntro";
import { QFResults } from "./playoffs/QFResults";
import { SemiBracket } from "./playoffs/SemiBracket";
import { TaleOfTape } from "./playoffs/TaleOfTape";
import { TRANSITION } from "./theme";

const timing = linearTiming({ durationInFrames: TRANSITION });

// Scene lengths (frames): intro, quarterfinal results, bracket, semifinal 1, semifinal 2.
export const SEMIS_SCENES = [120, 240, 270, 360, 360];
export const SEMIS_TOTAL = SEMIS_SCENES.reduce((a, b) => a + b, 0) - (SEMIS_SCENES.length - 1) * TRANSITION;

export const PlayoffSemis: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#07122b" }}>
    <TransitionSeries>
      <TransitionSeries.Sequence name="Intro" durationInFrames={120}>
        <PlayoffIntro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={timing} />
      <TransitionSeries.Sequence name="Quarterfinal results" durationInFrames={240}>
        <QFResults />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
      <TransitionSeries.Sequence name="Bracket" durationInFrames={270}>
        <SemiBracket />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
      <TransitionSeries.Sequence name="Semifinal 1" durationInFrames={360}>
        <TaleOfTape game={0} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={timing} />
      <TransitionSeries.Sequence name="Semifinal 2" durationInFrames={360}>
        <TaleOfTape game={1} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
