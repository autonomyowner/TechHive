// Canonical hive status keys (stored in Convex) → restrained presentation.
// Color is reserved for status semantics only; icons stay monochrome elsewhere.
export type StatusKey = "excellent" | "good" | "warning" | "danger";

export interface StatusMeta {
  /** i18n key under `status.*` */
  labelKey: string;
  /** badge text + subtle background */
  badge: string;
  /** solid dot / marker color (hex, used by Leaflet markers) */
  hex: string;
  /** muted text color for accents */
  text: string;
}

export const STATUS_META: Record<StatusKey, StatusMeta> = {
  excellent: {
    labelKey: "status.excellent",
    badge: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
    hex: "#10b981",
    text: "text-emerald-300",
  },
  good: {
    labelKey: "status.good",
    badge: "bg-sky-500/15 text-sky-300 border border-sky-500/30",
    hex: "#0ea5e9",
    text: "text-sky-300",
  },
  warning: {
    labelKey: "status.warning",
    badge: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
    hex: "#f59e0b",
    text: "text-amber-300",
  },
  danger: {
    labelKey: "status.danger",
    badge: "bg-rose-500/15 text-rose-300 border border-rose-500/30",
    hex: "#f43f5e",
    text: "text-rose-300",
  },
};

export const STATUS_ORDER: StatusKey[] = ["excellent", "good", "warning", "danger"];
