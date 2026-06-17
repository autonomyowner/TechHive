import { useQuery, useMutation } from "convex/react";
import { useTranslation } from "react-i18next";
import {
  Activity,
  ShieldCheck,
  Bell,
  Gauge,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { HexStat } from "../components/ui-kit/Hexagon";
import { cardClass } from "../components/ui-kit/chart";
import { formatLastUpdate } from "../../shared/format";
import { useLang } from "../../shared/useLang";

const SEVERITY = {
  high: { ring: "border-rose-500/40", text: "text-rose-300", bg: "bg-rose-500/15" },
  medium: { ring: "border-amber-500/40", text: "text-amber-300", bg: "bg-amber-500/15" },
  low: { ring: "border-emerald-500/40", text: "text-emerald-300", bg: "bg-emerald-500/15" },
} as const;

export function DiseaseDetection() {
  const { t } = useTranslation();
  const lang = useLang();
  const alerts = useQuery(api.alerts.list, {});
  const hives = useQuery(api.hives.list);
  const markRead = useMutation(api.alerts.markRead);
  const markAllRead = useMutation(api.alerts.markAllRead);

  if (alerts === undefined || hives === undefined) {
    return (
      <div className="container mx-auto max-w-5xl px-6 py-10">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-3xl bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  const unread = alerts.filter((a) => !a.read);
  const lastCheck = hives.length
    ? Math.max(...hives.map((h) => h.lastUpdate))
    : Date.now();
  const avgDetection = alerts.length
    ? Math.round(alerts.reduce((s, a) => s + a.detection, 0) / alerts.length)
    : 94;

  const metrics = [
    { icon: Activity, label: t("disease.metrics.lastCheck"), value: formatLastUpdate(lastCheck, lang) },
    { icon: ShieldCheck, label: t("disease.metrics.monitored"), value: hives.length },
    { icon: Bell, label: t("disease.metrics.activeAlerts"), value: unread.length },
    { icon: Gauge, label: t("disease.metrics.accuracy"), value: `${avgDetection}%` },
  ];

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-10 text-center">
        <h1 className="mb-2 text-3xl font-bold text-white sm:text-4xl">{t("disease.title")}</h1>
        <p className="text-slate-400">{t("disease.subtitle")}</p>
      </div>

      <div className="mb-12 flex flex-wrap justify-center gap-5">
        {metrics.map((m, i) => (
          <HexStat key={i} icon={m.icon} label={m.label} value={m.value} />
        ))}
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">{t("disease.alertsTitle")}</h2>
        {unread.length > 0 && (
          <button
            onClick={() => void markAllRead()}
            className="rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
          >
            {t("disease.markAllRead")}
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className={`${cardClass} flex flex-col items-center gap-3 p-12 text-center`}>
          <CheckCircle2 className="h-10 w-10 text-emerald-300/80" strokeWidth={1.5} />
          <p className="text-slate-300">{t("disease.noAlerts")}</p>
        </div>
      ) : (
        <div className="space-y-5">
          {alerts.map((alert) => (
            <AlertCard key={alert._id} alert={alert} onRead={() => void markRead({ alertId: alert._id })} />
          ))}
        </div>
      )}

      {/* Info */}
      <div className={`${cardClass} mt-12 flex items-start gap-4 p-6`}>
        <Info className="h-7 w-7 shrink-0 text-amber-300/80" strokeWidth={1.5} />
        <div>
          <h3 className="mb-2 text-lg font-bold text-amber-300">{t("disease.infoTitle")}</h3>
          <p className="leading-relaxed text-slate-300">{t("disease.infoText")}</p>
        </div>
      </div>
    </div>
  );
}

function AlertCard({ alert, onRead }: { alert: Doc<"alerts">; onRead: () => void }) {
  const { t } = useTranslation();
  const lang = useLang();
  const sev = SEVERITY[alert.severity];
  const Icon = alert.severity === "low" ? CheckCircle2 : AlertTriangle;

  return (
    <div className={`${cardClass} border-2 p-6 ${sev.ring} ${alert.read ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full ${sev.bg}`}>
            <Icon className={`h-6 w-6 ${sev.text}`} strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              {t(alert.titleKey)} — {alert.hiveName}
            </h3>
            <p className="mt-1 text-slate-300">
              {t(alert.descKey, (alert.params ?? {}) as Record<string, unknown>) as string}
            </p>
            <div className="mt-3 flex flex-wrap gap-6 text-sm">
              <div>
                <p className="text-slate-500">{t("disease.detectionRate")}</p>
                <p className={`font-bold ${sev.text}`}>{alert.detection}%</p>
              </div>
              <div>
                <p className="text-slate-500">{t("disease.time")}</p>
                <p className="text-slate-200">{formatLastUpdate(alert.createdAt, lang)}</p>
              </div>
            </div>
          </div>
        </div>
        {!alert.read && (
          <button
            onClick={onRead}
            className="rounded-full bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
          >
            {t("disease.markRead")}
          </button>
        )}
      </div>

      {alert.severity !== "low" && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <h4 className="mb-2 font-semibold text-white">{t("disease.recommended")}</h4>
          <ul className="space-y-1.5 text-slate-300">
            {["inspect", "monitor", "check"].map((a) => (
              <li key={a} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                {t(`disease.actions.${a}`)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
