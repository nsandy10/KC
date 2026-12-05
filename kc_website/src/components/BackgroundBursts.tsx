import type { CSSProperties } from "react";

// Faint firework bursts spread across the whole home page background. They sit behind the content and never block it.
// Each one fires, fades and rests on its own rhythm. Pure CSS, fixed positions, no client JavaScript.

const XS = [5, 50, 94, 26, 76, 6, 58, 92, 30, 70, 10, 50, 88, 30, 18, 64, 40, 84, 96, 14, 46, 74];
const YS = [4, 6, 9, 20, 24, 38, 42, 50, 60, 66, 78, 84, 90, 96, 12, 30, 54, 72, 33, 58, 88, 46];

const BURSTS = XS.map((x, i) => ({
  x,
  y: YS[i],
  size: 150 + ((i * 37) % 5) * 20,
  dur: 8 + ((i * 7) % 5),
  delay: (i * 0.9) % 8,
  n: 12 + ((i * 3) % 3) * 2,
}));

const COLORS = ["#C9A55A", "#D9B66E", "#A8781F", "#E2C07A"];

export default function BackgroundBursts() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {BURSTS.map((b, bi) => (
        <div
          key={bi}
          className="kc-bg-burst absolute"
          style={
            {
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: b.size,
              height: b.size,
              marginLeft: -b.size / 2,
              marginTop: -b.size / 2,
              "--dur": `${b.dur}s`,
              "--delay": `${b.delay}s`,
            } as CSSProperties
          }
        >
          {Array.from({ length: b.n }, (_, i) => {
            const a = (i * 360) / b.n + ((i * 11) % 5) - 2;
            const d = b.size * (0.3 + ((i * 37) % 7) / 70);
            const len = b.size * (0.1 + ((i * 53) % 5) / 60);
            return (
              <span
                key={i}
                className="kc-bg-spark"
                style={
                  {
                    "--a": `${a}deg`,
                    "--d": `${d}px`,
                    "--k": `${len / d}`,
                    "--c": COLORS[i % COLORS.length],
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
