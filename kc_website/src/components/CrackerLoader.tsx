// Small rocket-and-burst loader, shown only while a page loads (app/loading.tsx).
// Sized to roughly a cursor, centered on the screen. Pure CSS.
export default function CrackerLoader() {
  const sparks = Array.from({ length: 8 }, (_, i) => `${i * 45}deg`);

  return (
    <div
      role="status"
      aria-label="Loading"
      className="kc-loader pointer-events-none fixed left-1/2 top-1/2 z-[60] h-9 w-9 -translate-x-1/2 -translate-y-1/2"
    >
      <span className="kc-rocket" />
      <div className="kc-burst-point">
        {sparks.map((a, i) => (
          <span key={i} className="kc-spark" style={{ ["--a" as string]: a }} />
        ))}
      </div>
    </div>
  );
}
