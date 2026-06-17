import { useMemo } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { useTranslation } from "react-i18next";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import {
  Boxes,
  HeartPulse,
  Bell,
  Thermometer,
  Droplets,
  TrendingUp,
  Weight,
  Activity,
  Wind,
  Shield,
} from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { HexStat } from "../components/ui-kit/Hexagon";
import { StatusBadge } from "../components/ui-kit/StatusBadge";
import { CHART, cardClass } from "../components/ui-kit/chart";
import { formatLastUpdate, formatDay } from "../../shared/format";
import { useLang } from "../../shared/useLang";

const DAY_MS = 24 * 60 * 60 * 1000;

export function OverviewDashboard() {
  const { t } = useTranslation();
  const lang = useLang();
  // Stable across renders — recomputing Date.now() each render would change the
  // query args every render and trigger an infinite useQuery re-subscribe loop.
  const sinceMs = useMemo(() => Date.now() - 7 * DAY_MS, []);
  const stats = useQuery(api.hives.stats);
  const hives = useQuery(api.hives.list);
  const series = useQuery(api.readings.userSeries, { kind: "daily", sinceMs });

  if (stats === undefined || hives === undefined) {
    return <PageLoading />;
  }

  const statTiles = [
    { icon: Boxes, label: t("overview.stats.totalHives"), value: stats.total },
    { icon: HeartPulse, label: t("overview.stats.healthyHives"), value: stats.healthy },
    { icon: Bell, label: t("overview.stats.activeAlerts"), value: stats.totalAlerts },
    { icon: Thermometer, label: t("overview.stats.avgTemp"), value: `${stats.avgTemp}°C` },
    { icon: Droplets, label: t("overview.stats.avgHumidity"), value: `${stats.avgHumidity}%` },
    {
      icon: TrendingUp,
      label: t("overview.stats.totalProduction"),
      value: `${stats.totalProduction} ${t("common.kg")}`,
    },
  ];

  const trendData = (series ?? []).map((p) => ({
    label: formatDay(p.t, lang),
    temp: p.temp,
    humidity: p.humidity,
  }));

  const productionData = hives.map((h) => ({
    name: h.name.replace(/[^0-9]/g, "") || h.name,
    production: h.production,
  }));

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-10 text-center text-3xl font-bold text-white sm:text-4xl">
        {t("overview.title")}
      </h1>

      {/* Stats */}
      <div className="mb-14 flex flex-wrap justify-center gap-5">
        {statTiles.map((s, i) => (
          <HexStat key={i} icon={s.icon} label={s.label} value={s.value} />
        ))}
      </div>

      {/* Charts */}
      <div className="mb-14 grid gap-6 md:grid-cols-2">
        <div className={`${cardClass} p-6`}>
          <h3 className="mb-4 text-center font-semibold text-amber-300">
            {t("overview.tempHumidityChart")}
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
              <XAxis dataKey="label" stroke={CHART.axis} />
              <YAxis stroke={CHART.axis} />
              <Tooltip contentStyle={CHART.tooltip} />
              <Line type="monotone" dataKey="temp" stroke={CHART.series.temp} strokeWidth={2.5} name={t("overview.metrics.temp")} dot={false} />
              <Line type="monotone" dataKey="humidity" stroke={CHART.series.humidity} strokeWidth={2.5} name={t("overview.metrics.humidity")} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className={`${cardClass} p-6`}>
          <h3 className="mb-4 text-center font-semibold text-amber-300">
            {t("overview.productionChart")}
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={productionData}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} />
              <XAxis dataKey="name" stroke={CHART.axis} />
              <YAxis stroke={CHART.axis} />
              <Tooltip contentStyle={CHART.tooltip} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
              <Bar dataKey="production" fill={CHART.series.production} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hive grid */}
      <h2 className="mb-6 text-center text-2xl font-bold text-white">
        {t("overview.allHives")}
      </h2>
      <div className="mb-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {hives.map((hive) => (
          <Link
            key={hive._id}
            to={`/hive/${hive._id}`}
            className={`${cardClass} p-5 transition-colors hover:border-amber-400/40`}
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">{hive.name}</h3>
                <p className="text-sm text-slate-400">{hive.location}</p>
              </div>
              <StatusBadge status={hive.status} />
            </div>
            <div className="mb-4 grid grid-cols-2 gap-3">
              <Metric icon={Thermometer} label={t("overview.metrics.temp")} value={`${hive.temperature}°C`} />
              <Metric icon={Droplets} label={t("overview.metrics.humidity")} value={`${hive.humidity}%`} />
              <Metric icon={Weight} label={t("overview.metrics.weight")} value={`${hive.weight} ${t("common.kg")}`} />
              <Metric icon={Activity} label={t("overview.metrics.activity")} value={`${hive.sound} dB`} />
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-sm">
              <span className="text-slate-400">
                {formatLastUpdate(hive.lastUpdate, lang)}
              </span>
              {hive.alertsCount > 0 && (
                <span className="flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-1 text-rose-300">
                  <Bell className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {hive.alertsCount}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Systems */}
      <h2 className="mb-6 text-center text-2xl font-bold text-white">
        {t("overview.systemsTitle")}
      </h2>
      <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-2">
        <SystemCard
          icon={Wind}
          title={t("overview.ventSystem")}
          text={t("overview.activeOfTotal", { active: stats.ventilationActive, total: stats.total })}
        />
        <SystemCard
          icon={Shield}
          title={t("overview.coverSystem")}
          text={t("overview.activeOfTotal", { active: stats.coverActive, total: stats.total })}
        />
      </div>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Thermometer;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-950/40 p-3">
      <div className="mb-1 flex items-center gap-1.5 text-slate-400">
        <Icon className="h-4 w-4" strokeWidth={1.75} />
        <span className="text-xs">{label}</span>
      </div>
      <p className="text-lg font-bold text-white">{value}</p>
    </div>
  );
}

function SystemCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Wind;
  title: string;
  text: string;
}) {
  return (
    <div className={`${cardClass} flex items-center justify-between p-6`}>
      <div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <p className="text-amber-300">{text}</p>
      </div>
      <Icon className="h-10 w-10 text-amber-300/70" strokeWidth={1.5} />
    </div>
  );
}

function PageLoading() {
  return (
    <div className="container mx-auto max-w-7xl px-6 py-10">
      <div className="mb-10 h-10 w-72 animate-pulse rounded-lg bg-white/5" />
      <div className="flex flex-wrap justify-center gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-44 w-40 animate-pulse rounded-2xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}
