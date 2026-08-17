/**
 * Hand-authored nightlife artwork.
 *
 * Stock photography isn't used here: these scenes are layered gradient light
 * pools plus an SVG crowd silhouette, so they carry no licence, add no network
 * requests, and can be re-tinted per slide from a single palette object.
 *
 * The composition is a gig poster: a bright glow band across the middle acts as
 * the stage light, the crowd sits in front of it in near-black, and the slide
 * copy lands over the crowd where a bottom scrim guarantees contrast.
 */

export type ScenePalette = {
  id: string;
  /** Slide headline shown over the art. */
  kicker: string;
  headline: string;
  sub: string;
  /** Light-pool colours, back to front. */
  lights: string[];
  /** The wide glow the crowd is silhouetted against. */
  horizon: string;
  /** Base wash behind everything. */
  wash: string;
};

export const SCENES: ScenePalette[] = [
  {
    id: "house",
    kicker: "Tonight, 9:30pm · Koramangala",
    headline: "House parties that\nactually happen.",
    sub: "Real hosts, real addresses, capped guest lists. No endless group chat.",
    lights: ["#7C3AED", "#D946EF", "#FF3D8B", "#FFC24B"],
    horizon: "#C026D3",
    wash: "radial-gradient(130% 100% at 20% 6%, #2E1160 0%, #170C2C 48%, #08050F 100%)",
  },
  {
    id: "gig",
    kicker: "Friday · Live at The Humming Tree",
    headline: "Front row with\nstrangers turned crew.",
    sub: "Find the gig, find the group going, walk in with people who get it.",
    lights: ["#FF3D8B", "#FFC24B", "#FF6B4A", "#D946EF"],
    horizon: "#FF3D8B",
    wash: "radial-gradient(130% 100% at 78% 4%, #5A1240 0%, #230C24 48%, #08050F 100%)",
  },
  {
    id: "techno",
    kicker: "Saturday · Warehouse set, 11pm",
    headline: "Dance floors,\nnot doom scrolls.",
    sub: "Line-ups worth leaving the house for, with a crowd matched to your taste.",
    lights: ["#4F46E5", "#22D3EE", "#7C3AED", "#D946EF"],
    horizon: "#22D3EE",
    wash: "radial-gradient(130% 100% at 50% 2%, #122A63 0%, #0C1130 48%, #08050F 100%)",
  },
  {
    id: "cafe",
    kicker: "Sunday · Cold brew & board games",
    headline: "Low-key hangs\nfor slow Sundays.",
    sub: "Not every night is a rave. Some are card games and too much coffee.",
    lights: ["#FFC24B", "#FF8A5B", "#FF3D8B", "#D946EF"],
    horizon: "#FFA23B",
    wash: "radial-gradient(130% 100% at 30% 8%, #5A3312 0%, #2A1526 48%, #08050F 100%)",
  },
];

/**
 * Light pools, positioned in the upper-middle band so they read as lamps and
 * lasers above the crowd. Fixed layout — deterministic across server/client.
 */
const LIGHTS = [
  { top: "10%", left: "4%", w: "34rem", h: "30rem", opacity: 0.62, delay: "0s" },
  { top: "-4%", left: "52%", w: "40rem", h: "34rem", opacity: 0.55, delay: "-7s" },
  { top: "30%", left: "74%", w: "26rem", h: "24rem", opacity: 0.5, delay: "-13s" },
  { top: "34%", left: "-6%", w: "28rem", h: "26rem", opacity: 0.45, delay: "-19s" },
  { top: "18%", left: "30%", w: "22rem", h: "20rem", opacity: 0.42, delay: "-10s" },
];

/** Small sharp specks that read as distant string lights and phone flashes. */
const SPECKS = [
  { top: "16%", left: "13%", r: 2.6 },
  { top: "11%", left: "41%", r: 1.8 },
  { top: "24%", left: "67%", r: 3 },
  { top: "8%", left: "79%", r: 1.8 },
  { top: "31%", left: "88%", r: 2.2 },
  { top: "28%", left: "25%", r: 1.8 },
  { top: "39%", left: "55%", r: 2.2 },
  { top: "14%", left: "61%", r: 1.6 },
  { top: "36%", left: "8%", r: 2 },
  { top: "21%", left: "94%", r: 1.7 },
];

export function HeroScene({
  palette,
  className = "",
}: {
  palette: ScenePalette;
  className?: string;
}) {
  return (
    <div
      className={`grain absolute inset-0 overflow-hidden ${className}`}
      style={{ background: palette.wash }}
      aria-hidden="true"
    >
      {/* Light pools */}
      {LIGHTS.map((light, index) => (
        <div
          key={index}
          className="absolute animate-drift rounded-full mix-blend-screen"
          style={{
            top: light.top,
            left: light.left,
            width: light.w,
            height: light.h,
            background: `radial-gradient(closest-side, ${
              palette.lights[index % palette.lights.length]
            } 0%, ${palette.lights[index % palette.lights.length]}55 42%, transparent 74%)`,
            opacity: light.opacity,
            animationDelay: light.delay,
          }}
        />
      ))}

      {/* Distant specks */}
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        {SPECKS.map((speck, index) => (
          <circle
            key={index}
            cx={speck.left}
            cy={speck.top}
            r={speck.r}
            fill={palette.lights[(index + 1) % palette.lights.length]}
            opacity={0.85}
          />
        ))}
      </svg>

      {/* Stage glow: the soft pool the crowd is silhouetted against. Centred
          inside an oversized box so its falloff never meets an edge — a hard
          cutoff here reads as a seam straight across the hero. */}
      <div
        className="absolute inset-x-[-20%] mix-blend-screen"
        style={{
          top: "12%",
          height: "84%",
          background: `radial-gradient(46% 34% at 50% 56%, ${palette.horizon} 0%, ${palette.horizon}55 40%, transparent 72%)`,
          opacity: 0.75,
        }}
      />

      {/* Crowd, foreground */}
      <Crowd />

      {/* Legibility scrim: strong at the bottom where the copy sits, almost
          absent up top so the lights stay bright. */}
      <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-ink-900 via-ink-900/72 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-[16%] bg-gradient-to-b from-ink-900/65 to-transparent" />
    </div>
  );
}

/**
 * Silhouetted crowd. Heads, shoulders and raised arms in near-black, sized so
 * the heads sit just below the stage glow.
 */
function Crowd() {
  return (
    <svg
      className="absolute inset-x-0 bottom-0 h-[52%] w-full"
      viewBox="0 0 1200 300"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g fill="#050309">
        {/* Back row — smaller, and hazed so it reads as depth not clutter */}
        <g opacity="0.55">
          <Person x={40} y={92} scale={0.66} />
          <Person x={150} y={100} scale={0.62} arm="left" />
          <Person x={258} y={94} scale={0.64} />
          <Person x={372} y={102} scale={0.6} />
          <Person x={476} y={92} scale={0.66} arm="right" />
          <Person x={592} y={98} scale={0.63} />
          <Person x={702} y={93} scale={0.65} />
          <Person x={814} y={101} scale={0.61} arm="left" />
          <Person x={926} y={95} scale={0.64} />
          <Person x={1034} y={100} scale={0.62} arm="right" />
          <Person x={1140} y={94} scale={0.65} />
        </g>

        {/* Front row — larger, fully opaque */}
        <Person x={-30} y={132} scale={1} />
        <Person x={96} y={142} scale={0.94} arm="right" />
        <Person x={228} y={128} scale={1.05} />
        <Person x={364} y={140} scale={0.97} />
        <Person x={492} y={124} scale={1.1} arm="left" />
        <Person x={634} y={138} scale={1} />
        <Person x={762} y={130} scale={1.04} arm="right" />
        <Person x={894} y={143} scale={0.95} />
        <Person x={1022} y={127} scale={1.06} />
        <Person x={1146} y={139} scale={0.98} arm="left" />
      </g>
    </svg>
  );
}

/** One silhouette: head + shoulder mass, optionally with an arm in the air. */
function Person({
  x,
  y,
  scale,
  arm,
}: {
  x: number;
  y: number;
  scale: number;
  arm?: "left" | "right";
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="46" cy="26" r="25" />
      {/* Shoulders flaring down past the bottom edge */}
      <path d="M-2 320V104c0-26 22-46 48-46s48 20 48 46v216H-2Z" />
      {arm === "left" && <path d="M12 116 -20 30a12 12 0 0 1 21-11l28 80Z" />}
      {arm === "right" && <path d="M80 116 112 30a12 12 0 0 0-21-11l-28 80Z" />}
    </g>
  );
}
