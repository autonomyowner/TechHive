import { LucideIcon } from "lucide-react";

const HEX_CLIP =
  "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";

/** A hexagonal stat tile. Icon is monochrome (inherits a muted foreground). */
export function HexStat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="group relative h-44 w-40">
      <div
        className="absolute inset-0 bg-amber-400/5 transition-colors group-hover:bg-amber-400/10"
        style={{ clipPath: HEX_CLIP }}
      />
      <div
        className="absolute inset-[1.5px] flex flex-col items-center justify-center gap-2 bg-slate-900/80 p-4 text-center backdrop-blur"
        style={{ clipPath: HEX_CLIP }}
      >
        <Icon className="h-6 w-6 text-amber-300/80" strokeWidth={1.75} />
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
}
