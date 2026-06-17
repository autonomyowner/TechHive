// Restrained ambient backdrop shared across pages: a faint honeycomb texture
// and a single soft amber glow. No loud gradients, no stock photos.
export function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-slate-950">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950" />
      <div className="absolute -top-40 start-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-amber-500/10 blur-3xl" />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='56' height='49' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M14 0l14 8.08v16.16L14 32.33 0 24.24V8.08L14 0z' fill='none' stroke='%23fbbf24' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: "56px 49px",
        }}
      />
    </div>
  );
}
