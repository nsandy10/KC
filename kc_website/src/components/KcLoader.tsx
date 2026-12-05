import CrackerLoader from "@/components/CrackerLoader";

// The three loaders shown during page loads. RouteLoader switches between them.
// variant 0 = cracker rocket, 1 = flower pot (sparks fountain up and fall), 2 = chakra (spinning wheel that throws sparks off its rim).
// Pure CSS and SVG, no images.
export default function KcLoader({ variant }: { variant: number }) {
  if (variant % 3 === 1) return <FlowerPotLoader />;
  if (variant % 3 === 2) return <ChakraLoader />;
  return <CrackerLoader />;
}

const BOX = "pointer-events-none fixed left-1/2 top-1/2 z-[60] h-14 w-14 -translate-x-1/2 -translate-y-1/2";

// Flower pot: a pot on the ground throws a fan of sparks up, and they arc down and fade.
function FlowerPotLoader() {
  const sparks = Array.from({ length: 14 }, (_, i) => {
    const angle = -75 + (i * 150) / 13; // fan from left to right, upward
    const r = 18 + (i % 3) * 6;
    const rad = (angle * Math.PI) / 180;
    return {
      dx: Math.sin(rad) * r,
      dy: -Math.cos(rad) * r * 1.5,
      delay: (i % 5) * 0.09,
    };
  });

  return (
    <div role="status" aria-label="Loading" className={BOX}>
      <span className="kc-fp-glow" />
      {sparks.map((s, i) => (
        <span
          key={i}
          className="kc-fp-spark"
          style={{
            ["--dx" as string]: `${s.dx}px`,
            ["--dy" as string]: `${s.dy}px`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
      {/* triangular base */}
      <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* cone-shaped base, like the cracker in the reference photo */}
        <path
          d="M28 34 Q33 40 36.5 48 L19.5 48 Q23 40 28 34 Z"
          fill="#b3202a"
          stroke="#d6b56d"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <line x1="22.5" y1="42" x2="33.5" y2="42" stroke="#d6b56d" strokeWidth="1.2" />
        <line x1="21.5" y1="45.5" x2="34.5" y2="45.5" stroke="#d6b56d" strokeWidth="0.9" opacity="0.7" />
      </svg>
    </div>
  );
}

// Chakra: a wheel spins on the ground, and sparks fly off its rim in every direction.
function ChakraLoader() {
  const sparks = Array.from({ length: 10 }, (_, i) => ({
    a: i * 36,
    delay: (i % 4) * 0.13,
  }));

  return (
    <div role="status" aria-label="Loading" className={BOX}>
      <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* spinning arms with bright tips (smaller wheel, no outer ring) */}
        <g className="kc-spin" style={{ transformOrigin: "28px 28px" }}>
          {/* 16 curved arms, alternating long and short, so it reads as a chakra rather than a fan */}
          {Array.from({ length: 16 }, (_, i) => {
            const long = i % 2 === 0;
            const r = long ? 13 : 9.5;
            const a = (i * 360) / 16;
            return (
              <g key={i} transform={`rotate(${a} 28 28)`}>
                <path
                  d={`M28 28 Q36 ${28 - r * 0.5} 28 ${28 - r}`}
                  fill="none"
                  stroke="#e9d29b"
                  strokeWidth={long ? 1.8 : 1.3}
                  strokeLinecap="round"
                />
                <circle cx="28" cy={28 - r} r={long ? 1.6 : 1.1} fill="#fff3c4" />
              </g>
            );
          })}
          <circle cx="28" cy="28" r="2.4" fill="#d6b56d" />
        </g>
      </svg>
      {sparks.map((s, i) => (
        <span
          key={i}
          className="kc-ch-spark"
          style={{ ["--a" as string]: `${s.a}deg`, animationDelay: `${s.delay}s` }}
        />
      ))}
    </div>
  );
}
