import type { CSSProperties } from "react";

// Hero firework display. Pure CSS, no client JavaScript. Positions are fixed so the server and the browser render the same markup.
// Two separate bursts, one after the other: streak A rises to the main burst; streak B rises to the smaller second burst.
// Each spark moves outward from a common circle, so the middle stays open with a clean circular gap as the sparks spread.
// Sparks taper: a thin tail and a slightly thicker rounded head. Colours are the site's gold tones.

const COLORS = ["#A8781F", "#C9A55A", "#D9B66E", "#8A6418"];

type Spark = { a: number; len: number; c: string };

// Main burst: 40 sparks spread evenly around a circle, with small, deterministic variations in length.
const MAIN: Spark[] = Array.from({ length: 40 }, (_, i) => ({
  a: (i * 360) / 40 + ((i * 7) % 5) - 2,
  len: 46 + ((i * 53) % 5) * 9,
  c: COLORS[i % COLORS.length],
}));

// Second, smaller burst further away, fired after the main burst has faded.
const SECONDARY: Spark[] = Array.from({ length: 22 }, (_, i) => ({
  a: (i * 360) / 22 + 6,
  len: 30 + ((i * 41) % 4) * 6,
  c: COLORS[(i + 1) % COLORS.length],
}));

// Streak A goes to the main burst (rises from the bottom-left). Streak B goes to the second burst (rises from lower-left).
const STREAKS = [
  { x: -18, r: 17, className: "kc-fw-streak-a" },
  { x: -10, r: -16, className: "kc-fw-streak-b" },
];

// gap: radius of the open circle in the middle of each burst, in px.
function Burst({ sparks, className, gap }: { sparks: Spark[]; className: string; gap: number }) {
  return (
    <div className={`kc-fw-burst ${className}`} style={{ ["--g" as string]: `${gap}px` } as CSSProperties}>
      <span className="kc-fw-flash-core" />
      {sparks.map((s, i) => (
        <span
          key={i}
          className="kc-fw-spark"
          style={
            {
              "--a": `${s.a}deg`,
              "--len": `${s.len}px`,
              "--w": `${(s.len / 16).toFixed(2)}px`,
              "--c": s.c,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export default function HeroFireworks() {
  return (
    <div aria-hidden className="kc-fw relative mx-auto aspect-square w-full max-w-[460px]">
      {/* Soft warm light that swells with each burst */}
      <div className="kc-fw-glow absolute inset-0" />

      {STREAKS.map((s) => (
        <span
          key={s.className}
          className={`kc-fw-streak ${s.className}`}
          style={{ ["--x" as string]: `${s.x}cqw`, ["--r" as string]: `${s.r}deg` } as CSSProperties}
        />
      ))}

      <Burst sparks={MAIN} className="kc-fw-main" gap={70} />
      <Burst sparks={SECONDARY} className="kc-fw-second" gap={36} />
    </div>
  );
}
