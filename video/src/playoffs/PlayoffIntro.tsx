import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Interactive, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { playoffs } from "../playoffs";
import { colors, display } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = Easing.bezier(0.16, 1, 0.3, 1);

export const PlayoffIntro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background accent="#6b4bc4" />
      <Audio src={staticFile("sfx/swoosh.ogg")} volume={0.6} />
      <Sequence name="Hit" from={12} layout="none">
        <Audio src={staticFile("sfx/intro-hit.ogg")} volume={0.8} />
      </Sequence>

      {/* Purple sweep */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            position: "absolute",
            width: 2600,
            height: 320,
            background: "linear-gradient(90deg, #4b2bb0, #7b4be0)",
            rotate: "-6deg",
            translate: interpolate(frame, [0, 14], ["-2600px 0px", "0px 0px"], { ...clamp, easing: pop }),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 2600,
            height: 24,
            background: colors.gold,
            rotate: "-6deg",
            translate: interpolate(frame, [4, 18], ["2600px 186px", "0px 186px"], { ...clamp, easing: pop }),
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
        <Interactive.Div
          name="Kicker"
          style={{
            fontFamily: display,
            fontWeight: 500,
            fontSize: 54,
            letterSpacing: 18,
            color: colors.gold,
            opacity: interpolate(frame, [16, 26], [0, 1], clamp),
          }}
        >
          {playoffs.league} PLAYOFFS
        </Interactive.Div>
        <Interactive.Div
          name="Title"
          style={{
            fontFamily: display,
            fontWeight: 700,
            fontSize: 200,
            lineHeight: 1,
            fontStyle: "italic",
            color: "white",
            rotate: "-6deg",
            textShadow: "0 12px 40px rgba(0,0,0,0.55)",
            scale: interpolate(frame, [8, 20], [2.4, 1], { ...clamp, easing: pop, output: "perceptual-scale" }),
            opacity: interpolate(frame, [8, 14], [0, 1], clamp),
          }}
        >
          SEMIFINALS
        </Interactive.Div>
        <Interactive.Div
          name="Week plate"
          style={{
            marginTop: 70,
            padding: "10px 44px",
            background: "white",
            color: colors.navy,
            fontFamily: display,
            fontWeight: 700,
            fontSize: 64,
            letterSpacing: 6,
            rotate: "-6deg",
            scale: interpolate(frame, [24, 34], [0, 1], {
              ...clamp,
              easing: Easing.spring({ damping: 12 }),
              output: "perceptual-scale",
            }),
          }}
        >
          WEEK {playoffs.semifinals.week} PREVIEW
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
