import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Sequence } from "remotion";

/**
 * PLACEHOLDER SCAFFOLD.
 *
 * This file is a pipeline smoke test, not the final template. It deliberately
 * exercises the same rendering features the real recreation will need —
 * springs, interpolation, sequencing, 3D perspective, gradients, drop shadows
 * and blur filters — so we know the render path handles them before the
 * reference-accurate build starts.
 *
 * Dimensions and duration below are provisional and will be replaced with the
 * values measured from the reference video.
 */

export const TEMPLATE_WIDTH = 1080;
export const TEMPLATE_HEIGHT = 1920;
export const TEMPLATE_FPS = 30;
export const TEMPLATE_DURATION = 90;

export const Template: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 14, mass: 0.8 } });
  const rotate = interpolate(frame, [0, TEMPLATE_DURATION], [-18, 18]);
  const glow = interpolate(Math.sin((frame / TEMPLATE_FPS) * 2), [-1, 1], [0.35, 0.9]);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #0b0b14 0%, #1a1030 45%, #2b1146 100%)",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1200,
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 38%, rgba(148,92,255,${glow}) 0%, rgba(0,0,0,0) 55%)`,
          filter: "blur(40px)",
        }}
      />

      <Sequence from={0}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              width: 620,
              height: 620,
              borderRadius: 48,
              background: "linear-gradient(145deg, #ff5f8f 0%, #8b5cf6 60%, #38bdf8 100%)",
              boxShadow: "0 60px 120px rgba(0,0,0,0.55), inset 0 2px 24px rgba(255,255,255,0.25)",
              transform: `translateY(${(1 - enter) * 180}px) scale(${0.8 + enter * 0.2}) rotateY(${rotate}deg) rotateX(${rotate / 3}deg)`,
              transformStyle: "preserve-3d",
              opacity: enter,
            }}
          />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={12}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 260 }}>
          <div
            style={{
              color: "white",
              fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
              fontSize: 84,
              fontWeight: 800,
              letterSpacing: -2,
              textShadow: "0 12px 40px rgba(0,0,0,0.6)",
              opacity: interpolate(frame, [12, 30], [0, 1], { extrapolateRight: "clamp" }),
              transform: `translateY(${interpolate(frame, [12, 30], [40, 0], { extrapolateRight: "clamp" })}px)`,
            }}
          >
            Remotion ready
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
