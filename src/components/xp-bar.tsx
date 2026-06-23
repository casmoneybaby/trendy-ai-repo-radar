import { cn } from "@/lib/utils";

export function XpBar({ label, value, tone = "cyan" }: { label: string; value: number; tone?: "cyan" | "lime" | "pink" }) {
  const segments = Array.from({ length: 10 }, (_, index) => index < Math.round(value / 10));
  const color = tone === "lime" ? "bg-lime-300" : tone === "pink" ? "bg-pink-400" : "bg-cyan-300";
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between font-mono text-[11px] uppercase text-slate-400">
        <span>{label}</span>
        <span className="text-slate-100">{value}</span>
      </div>
      <div className="grid grid-cols-10 gap-1" aria-label={`${label}: ${value} out of 100`}>
        {segments.map((active, index) => (
          <span
            key={`${label}-${index}`}
            className={cn("h-2 border border-slate-700 bg-slate-900", active && color)}
          />
        ))}
      </div>
    </div>
  );
}

