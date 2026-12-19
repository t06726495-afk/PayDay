import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Interactive, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { season } from "../season";
import { colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = Easing.bezier(0.16, 1, 0.3, 1);

export const SeasonIntro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background accent={colors.gold} />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.6} />
      <Sequence name="Hit" from={12} layout="none">
        <Audio src={staticFile("sfx/intro-hit.ogg")} volume={0.8} />
      </Sequence>

      {/* Big faded year behind the title */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            fontFamily: display,
            fontWeight: 700,
            fontSize: 620,
            lineHeight: 1,
            color: "rgba(245,197,66,0.08)",
            letterSpacing: -10,
            scale: interpolate(frame, [0, 120], [1.15, 1], { ...clamp, output: "perceptual-scale" }),
          }}
        >
          {season.season}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
        <Interactive.Div
          name="League"
          style={{
            fontFamily: display,
            fontWeight: 500,
            fontSize: 54,
            letterSpacing: 22,
            color: colors.gold,
            opacity: interpolate(frame, [4, 14], [0, 1], clamp),
            translate: interpolate(frame, [4, 14], ["0px -30px", "0px 0px"], { ...clamp, easing: pop }),
          }}
        >
          {season.league}
        </Interactive.Div>
        <Interactive.Div
          name="Title"
          style={{
            fontFamily: display,
            fontWeight: 700,
            fontSize: 176,
            lineHeight: 1,
            fontStyle: "italic",
            color: "white",
            textShadow: "0 12px 40px rgba(0,0,0,0.55)",
            scale: interpolate(frame, [10, 22], [2.2, 1], { ...clamp, easing: pop, output: "perceptual-scale" }),
            opacity: interpolate(frame, [10, 16], [0, 1], clamp),
          }}
        >
          SEASON IN REVIEW
        </Interactive.Div>
        <Interactive.Div
          name="Subtitle plate"
          style={{
            marginTop: 40,
            padding: "10px 44px",
            background: "white",
            color: colors.navy,
            fontFamily: display,
            fontWeight: 700,
            fontSize: 60,
            letterSpacing: 6,
            scale: interpolate(frame, [26, 36], [0, 1], {
              ...clamp,
              easing: Easing.spring({ damping: 12 }),
              output: "perceptual-scale",
            }),
          }}
        >
          {season.season} REGULAR SEASON · FINAL
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
