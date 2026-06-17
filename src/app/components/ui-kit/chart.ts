// Shared Recharts theming so every chart looks consistent.
export const CHART = {
  grid: "#1e293b",
  axis: "#64748b",
  tooltip: {
    backgroundColor: "#0f172a",
    border: "1px solid rgba(251,191,36,0.4)",
    borderRadius: "12px",
    color: "#fff",
  } as const,
  series: {
    temp: "#f59e0b",
    humidity: "#0ea5e9",
    weight: "#10b981",
    sound: "#a78bfa",
    activity: "#fbbf24",
    production: "#fbbf24",
  },
};

export const cardClass =
  "rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur";
