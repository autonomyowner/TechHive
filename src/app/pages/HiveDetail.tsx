import { useMemo } from "react";
import { useParams, Link } from "react-router";
import { useQuery, useMutation } from "convex/react";
import { useTranslation } from "react-i18next";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Thermometer,
  Droplets,
  Weight,
  Volume2,
  TrendingUp,
  Battery,
  MapPin,
  Activity,
  HeartPulse,
  AlertTriangle,
  ArrowRight,
  Wind,
  Shield,
} from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { HexStat } from "../components/ui-kit/Hexagon";
import { StatusBadge } from "../components/ui-kit/StatusBadge";
import { CHART, cardClass } from "../components/ui-kit/chart";
import { formatLastUpdate, formatClock, formatDay } from "../../shared/format";
import { useLang } from "../../shared/useLang";

const HOUR_MS = 60 * 60 * 1000;

export function HiveDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const lang = useLang();
  const hiveId = id as Id<"hives"> | undefined;

  // Stable across renders to avoid an infinite useQuery re-subscribe loop.
  const sinceMs = useMemo(() => Date.now() - HOUR_MS, []);
  const hive = useQuery(api.hives.get, hiveId ? { hiveId } : "skip");
  const raw = useQuery(
    api.readings.recent,
    hiveId ? { hiveId, kind: "raw", sinceMs } : "skip",
  );
  const daily = useQuery(
    api.readings.recent,
    hiveId ? { hiveId, kind: "daily", limit: 14 } : "skip",
  );
  const setActuator = useMutation(api.hives.setActuator);

  if (hive === undefined) return <Loading />;

  if (hive === null) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-3xl font-bold text-amber-300">{t("hive.notFound")}</h1>
        <Link to="/overview" className="text-sky-400 hover:text-sky-300">
          {t("hive.backToOverview")}
        </Link>
      </div>
    );
  }

  const minuteData = (raw ?? []).map((r) => ({
    label: formatClock(r.t, lang),
    temp: r.temperature,
    humidity: r.humidity,
    weight: r.weight,
    sound: r.sound,
  }));
  const dailyData = (daily ?? []).map((r) => ({
    label: formatDay(r.t, lang),
    activity: r.activity,
  }));

  const sensors = [
    { icon: Thermometer, label: t("hive.sensors.temperature"), value: `${hive.temperature}°C` },
    { icon: Droplets, label: t("hive.sensors.humidity"), value: `${hive.humidity}%` },
    { icon: Weight, label: t("hive.sensors.weight"), value: `${hive.weight} ${t("common.kg")}` },
    { icon: Volume2, label: t("hive.sensors.sound"), value: `${hive.sound} dB` },
    { icon: TrendingUp, label: t("hive.sensors.production"), value: `${hive.production} ${t("common.kg")}` },
    { icon: Battery, label: t("hive.sensors.battery"), value: `${hive.battery}%` },
  ];

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        to="/overview"
        className="mb-6 inline-flex items-center gap-2 text-amber-300 hover:text-amber-200"
      >
        <ArrowRight className="h-5 w-5 rtl:rotate-180" strokeWidth={1.75} />
        {t("hive.backToOverview")}
      </Link>

      {/* Header */}
      <div className={`${cardClass} mb-8 p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-white">{hive.name}</h1>
            <div className="flex flex-wrap items-center gap-5 text-slate-300">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-amber-300/80" strokeWidth={1.75} />
                {hive.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-amber-300/80" strokeWidth={1.75} />
                {t("hive.lastUpdate")}: {formatLastUpdate(hive.lastUpdate, lang)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-end">
              <p className="text-sm text-slate-400">{t("hive.overallHealth")}</p>
              <p className="text-2xl font-bold text-emerald-300">{hive.health}%</p>
            </div>
            <StatusBadge status={hive.status} className="text-base" />
            <HeartPulse className="h-9 w-9 text-amber-300/70" strokeWidth={1.5} />
          </div>
        </div>

        {hive.alertsCount > 0 && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
            <AlertTriangle className="h-6 w-6 text-rose-300" strokeWidth={1.75} />
            <div>
              <h3 className="font-bold text-rose-300">{t("hive.activeAlert")}</h3>
              <p className="text-slate-300">
                {t("hive.alertsMessage", { count: hive.alertsCount })}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Sensors */}
      <h2 className="mb-6 text-center text-2xl font-bold text-white">
        {t("hive.currentReadings")}
      </h2>
      <div className="mb-12 flex flex-wrap justify-center gap-5">
        {sensors.map((s, i) => (
          <HexStat key={i} icon={s.icon} label={s.label} value={s.value} />
        ))}
      </div>

      {/* Charts */}
      <h2 className="mb-6 text-center text-2xl font-bold text-white">
        {t("hive.minuteMonitoring")}
      </h2>
      <div className="mb-12 grid gap-6 md:grid-cols-2">
        <ChartCard title={t("hive.tempHumidity")}>
          <AreaChart data={minuteData}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
            <XAxis dataKey="label" stroke={CHART.axis} minTickGap={24} />
            <YAxis stroke={CHART.axis} />
            <Tooltip contentStyle={CHART.tooltip} />
            <Area type="monotone" dataKey="temp" stroke={CHART.series.temp} fill={`${CHART.series.temp}33`} strokeWidth={2} name={t("overview.metrics.temp")} />
            <Area type="monotone" dataKey="humidity" stroke={CHART.series.humidity} fill={`${CHART.series.humidity}33`} strokeWidth={2} name={t("overview.metrics.humidity")} />
          </AreaChart>
        </ChartCard>

        <ChartCard title={t("hive.weightChart")}>
          <LineChart data={minuteData}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
            <XAxis dataKey="label" stroke={CHART.axis} minTickGap={24} />
            <YAxis stroke={CHART.axis} domain={["dataMin - 0.5", "dataMax + 0.5"]} />
            <Tooltip contentStyle={CHART.tooltip} />
            <Line type="monotone" dataKey="weight" stroke={CHART.series.weight} strokeWidth={2.5} dot={false} name={t("hive.sensors.weight")} />
          </LineChart>
        </ChartCard>

        <ChartCard title={t("hive.soundChart")}>
          <AreaChart data={minuteData}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
            <XAxis dataKey="label" stroke={CHART.axis} minTickGap={24} />
            <YAxis stroke={CHART.axis} />
            <Tooltip contentStyle={CHART.tooltip} />
            <Area type="monotone" dataKey="sound" stroke={CHART.series.sound} fill={`${CHART.series.sound}33`} strokeWidth={2} name={t("hive.sensors.sound")} />
          </AreaChart>
        </ChartCard>

        <ChartCard title={t("hive.dailyActivity")}>
          <LineChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
            <XAxis dataKey="label" stroke={CHART.axis} />
            <YAxis stroke={CHART.axis} />
            <Tooltip contentStyle={CHART.tooltip} />
            <Line type="monotone" dataKey="activity" stroke={CHART.series.activity} strokeWidth={2.5} dot={{ r: 3 }} name={t("overview.metrics.activity")} />
          </LineChart>
        </ChartCard>
      </div>

      {/* Smart systems */}
      <h2 className="mb-6 text-center text-2xl font-bold text-white">
        {t("hive.smartSystems")}
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <Toggle
          icon={Wind}
          title={t("hive.ventSystem")}
          on={hive.ventilation}
          onToggle={() => void setActuator({ hiveId: hive._id, field: "ventilation", value: !hive.ventilation })}
        />
        <Toggle
          icon={Shield}
          title={t("hive.coverSystem")}
          on={hive.cover}
          onToggle={() => void setActuator({ hiveId: hive._id, field: "cover", value: !hive.cover })}
        />
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactElement }) {
  return (
    <div className={`${cardClass} p-6`}>
      <h3 className="mb-4 text-center font-semibold text-amber-300">{title}</h3>
      <ResponsiveContainer width="100%" height={240}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

function Toggle({
  icon: Icon,
  title,
  on,
  onToggle,
}: {
  icon: typeof Wind;
  title: string;
  on: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className={`${cardClass} flex items-center justify-between p-6`}>
      <div className="flex items-center gap-4">
        <Icon className="h-9 w-9 text-amber-300/70" strokeWidth={1.5} />
        <div>
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <p className={on ? "text-emerald-300" : "text-slate-400"}>
            {on ? t("common.active") : t("common.inactive")}
          </p>
        </div>
      </div>
      <button
        onClick={onToggle}
        role="switch"
        aria-checked={on}
        aria-label={title}
        className={`relative h-8 w-14 rounded-full transition-colors ${on ? "bg-amber-400" : "bg-slate-600"}`}
      >
        <span
          className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "start-1" : "start-7"}`}
        />
      </button>
    </div>
  );
}

function Loading() {
  return (
    <div className="container mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8 h-32 animate-pulse rounded-2xl bg-white/5" />
      <div className="flex flex-wrap justify-center gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-44 w-40 animate-pulse rounded-2xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}
