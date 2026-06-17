import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { useTranslation } from "react-i18next";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { MapPin, Layers } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { STATUS_META, STATUS_ORDER, StatusKey } from "../../shared/status";
import { StatusBadge } from "../components/ui-kit/StatusBadge";
import { cardClass } from "../components/ui-kit/chart";

type Hive = Doc<"hives">;
type Filter = "all" | StatusKey;

function hiveIcon(status: StatusKey) {
  const hex = STATUS_META[status].hex;
  return L.divIcon({
    className: "",
    html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;background:${hex};box-shadow:0 0 0 4px ${hex}33,0 0 10px ${hex}66;border:2px solid #0f172a"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function FitBounds({ hives }: { hives: Hive[] }) {
  const map = useMap();

  // On client-side navigation the map mounts before its container has its final
  // size, leaving it gray until a refresh — invalidateSize fixes that.
  useEffect(() => {
    const id = setTimeout(() => map.invalidateSize(), 0);
    return () => clearTimeout(id);
  }, [map]);

  useEffect(() => {
    if (!hives.length) return;
    const bounds = L.latLngBounds(hives.map((h) => [h.lat, h.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
  }, [hives, map]);

  return null;
}

export function MapsPage() {
  const { t } = useTranslation();
  const hives = useQuery(api.hives.list);
  const [filter, setFilter] = useState<Filter>("all");

  if (hives === undefined) {
    return (
      <div className="container mx-auto max-w-7xl px-6 py-10">
        <div className="h-[600px] animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }

  const filtered = filter === "all" ? hives : hives.filter((h) => h.status === filter);
  const count = (s: StatusKey) => hives.filter((h) => h.status === s).length;
  const center: [number, number] = hives.length
    ? [hives[0].lat, hives[0].lng]
    : [24.7136, 46.6753];

  const filterBtn = (active: boolean) =>
    `rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
      active ? "bg-amber-400 text-slate-950" : "bg-slate-800/80 text-slate-300 hover:bg-slate-700/80"
    }`;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-3xl font-bold text-white sm:text-4xl">{t("maps.title")}</h1>
        <p className="text-slate-400">{t("maps.subtitle")}</p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap justify-center gap-3">
        <button onClick={() => setFilter("all")} className={filterBtn(filter === "all")}>
          {t("maps.filterAll")} ({hives.length})
        </button>
        {STATUS_ORDER.map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={filterBtn(filter === s)}>
            {t(STATUS_META[s].labelKey)} ({count(s)})
          </button>
        ))}
      </div>

      {/* Map */}
      <div className={`${cardClass} p-4 sm:p-6`}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <MapPin className="h-5 w-5 text-amber-300/80" strokeWidth={1.75} />
            <h2 className="text-lg font-bold">{t("maps.interactiveMap")}</h2>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-slate-400">
            <Layers className="h-4 w-4" strokeWidth={1.75} />
            {t("maps.hivesShown", { count: filtered.length })}
          </div>
        </div>

        <div className="h-[600px] overflow-hidden rounded-2xl">
          <MapContainer center={center} zoom={13} className="h-full w-full" scrollWheelZoom>
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitBounds hives={filtered} />
            {filtered.map((hive) => (
              <Marker key={hive._id} position={[hive.lat, hive.lng]} icon={hiveIcon(hive.status)}>
                <Popup>
                  <div className="min-w-[160px] text-slate-900">
                    <div className="mb-1 font-bold">{hive.name}</div>
                    <div className="mb-2 text-sm text-slate-600">{hive.location}</div>
                    <div className="text-sm">
                      {hive.temperature}°C · {hive.humidity}% · {hive.weight}
                      {t("common.kg")}
                    </div>
                    <Link to={`/hive/${hive._id}`} className="mt-1 inline-block text-sm font-semibold text-amber-600">
                      {t("nav.overview")} →
                    </Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Legend */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-6">
          {STATUS_ORDER.map((s) => (
            <div key={s} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: STATUS_META[s].hex }} />
              <span className="text-sm text-slate-300">{t(STATUS_META[s].labelKey)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((hive) => (
          <Link
            key={hive._id}
            to={`/hive/${hive._id}`}
            className={`${cardClass} p-4 transition-colors hover:border-amber-400/40`}
          >
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-bold text-white">{hive.name}</h3>
              <StatusBadge status={hive.status} className="text-xs" />
            </div>
            <p className="text-sm text-slate-400">{hive.location}</p>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3 w-3" strokeWidth={1.75} />
              {hive.lat.toFixed(4)}, {hive.lng.toFixed(4)}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
