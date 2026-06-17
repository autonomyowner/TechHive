import { useQuery, useMutation } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useTranslation } from "react-i18next";
import { LogOut, Languages } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { cardClass } from "../components/ui-kit/chart";
import { setLanguage } from "../../i18n";
import { useLang } from "../../shared/useLang";

type QuickKey = "notificationsEnabled" | "autoMonitoring" | "autoBackup" | "powerSaving";

export function Settings() {
  const { t } = useTranslation();
  const lang = useLang();
  const settings = useQuery(api.settings.get);
  const viewer = useQuery(api.users.viewer);
  const hives = useQuery(api.hives.list);
  const update = useMutation(api.settings.update);
  const { signOut } = useAuthActions();

  if (settings === undefined) {
    return (
      <div className="container mx-auto max-w-4xl px-6 py-10">
        <div className="h-64 animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }

  const quick: QuickKey[] = ["notificationsEnabled", "autoMonitoring", "autoBackup", "powerSaving"];
  const name = viewer?.name || viewer?.email?.split("@")[0] || "—";
  const email = viewer?.email ?? "";

  function switchLang(next: "ar" | "en") {
    setLanguage(next);
    void update({ language: next });
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-10 text-center">
        <h1 className="mb-2 text-3xl font-bold text-white sm:text-4xl">{t("settings.title")}</h1>
        <p className="text-slate-400">{t("settings.subtitle")}</p>
      </div>

      {/* Account */}
      <div className={`${cardClass} mb-6 flex flex-wrap items-center gap-5 p-6`}>
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/15 text-2xl font-bold text-amber-300">
          {name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white">{name}</h3>
          {email && <p className="text-slate-400">{email}</p>}
          <p className="text-amber-300">
            {t("settings.connectedHives", { count: hives?.length ?? 0 })}
          </p>
        </div>
        <button
          onClick={() => void signOut()}
          className="flex items-center gap-2 rounded-full border border-white/10 px-5 py-2.5 font-semibold text-slate-200 hover:bg-white/5"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
          {t("common.signOut")}
        </button>
      </div>

      {/* Language */}
      <div className={`${cardClass} mb-6 p-6`}>
        <div className="mb-4 flex items-center gap-2">
          <Languages className="h-5 w-5 text-amber-300/80" strokeWidth={1.75} />
          <h2 className="text-lg font-bold text-white">{t("settings.language")}</h2>
        </div>
        <div className="flex gap-3">
          {(["ar", "en"] as const).map((l) => (
            <button
              key={l}
              onClick={() => switchLang(l)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                lang === l ? "bg-amber-400 text-slate-950" : "bg-slate-800/80 text-slate-300 hover:bg-slate-700/80"
              }`}
            >
              {l === "ar" ? t("settings.arabic") : t("settings.english")}
            </button>
          ))}
        </div>
      </div>

      {/* Quick settings */}
      <div className={`${cardClass} mb-6 p-6`}>
        <h2 className="mb-6 text-lg font-bold text-white">{t("settings.quickSettings")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {quick.map((key) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/40 p-4"
            >
              <div className="pe-4">
                <h3 className="font-semibold text-white">{t(`settings.${key}.title`)}</h3>
                <p className="text-sm text-slate-400">{t(`settings.${key}.desc`)}</p>
              </div>
              <Switch
                on={settings[key]}
                onToggle={() => void update({ [key]: !settings[key] })}
                label={t(`settings.${key}.title`)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Thresholds */}
      <div className={`${cardClass} p-6`}>
        <h2 className="mb-6 text-lg font-bold text-white">{t("settings.thresholds")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <NumberField
            label={t("settings.tempThreshold")}
            value={settings.tempThresholdHigh}
            onCommit={(v) => void update({ tempThresholdHigh: v })}
          />
          <NumberField
            label={t("settings.soundThreshold")}
            value={settings.soundThresholdHigh}
            onCommit={(v) => void update({ soundThresholdHigh: v })}
          />
        </div>
      </div>
    </div>
  );
}

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      onClick={onToggle}
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-amber-400" : "bg-slate-600"}`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "start-1" : "start-6"}`}
      />
    </button>
  );
}

function NumberField({
  label,
  value,
  onCommit,
}: {
  label: string;
  value: number;
  onCommit: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-slate-400">{label}</span>
      <input
        type="number"
        defaultValue={value}
        onBlur={(e) => {
          const v = Number(e.target.value);
          if (!Number.isNaN(v) && v !== value) onCommit(v);
        }}
        className="w-full rounded-xl border border-white/10 bg-slate-950/40 px-4 py-2.5 text-white outline-none focus:border-amber-400/60"
      />
    </label>
  );
}
