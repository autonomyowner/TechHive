import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import {
  Thermometer,
  Droplets,
  Weight,
  Activity,
  MapPin,
  Bell,
  ArrowRight,
  Languages,
  ShieldCheck,
  Gauge,
  Wifi,
  UserPlus,
  Boxes,
  LineChart,
} from "lucide-react";
import { Background } from "../components/ui-kit/Background";
import { setLanguage } from "../../i18n";
import { useLang } from "../../shared/useLang";
import logo from "../../imports/pixelcut-export-removebg-preview.png";
import heroImg from "../../imports/n7l2.webp";
import showcaseImg from "../../imports/n7l1.webp";

const HEX_CLIP = "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";

export function LandingPage() {
  const { t } = useTranslation();
  const lang = useLang();

  const features = [
    { icon: Thermometer, key: "temp" },
    { icon: Droplets, key: "humidity" },
    { icon: Weight, key: "weight" },
    { icon: Activity, key: "sound" },
    { icon: MapPin, key: "gps" },
    { icon: Bell, key: "alerts" },
  ] as const;

  const stats = [
    { icon: Boxes, value: "6", key: "sensors" },
    { icon: Gauge, value: "24/7", key: "monitoring" },
    { icon: Bell, value: "∞", key: "alerts" },
    { icon: Languages, value: "AR · EN", key: "languages" },
  ] as const;

  const steps = [
    { icon: UserPlus, key: "one" },
    { icon: Wifi, key: "two" },
    { icon: LineChart, key: "three" },
  ] as const;

  return (
    <div className="relative min-h-screen">
      <Background />

      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <img src={logo} alt="" className="h-9 w-9 object-contain" />
            <span className="text-xl font-bold text-white">TechHive</span>
          </div>
          <div className="hidden items-center gap-6 md:flex">
            <a href="#features" className="text-sm font-semibold text-slate-300 hover:text-white">
              {t("landing.featuresTitle")}
            </a>
            <a href="#how" className="text-sm font-semibold text-slate-300 hover:text-white">
              {t("landing.howTitle")}
            </a>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLanguage(lang === "ar" ? "en" : "ar")}
              className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
            >
              <Languages className="h-4 w-4" strokeWidth={1.75} />
              {lang === "ar" ? "EN" : "ع"}
            </button>
            <Link
              to="/login"
              className="rounded-full bg-amber-400 px-5 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300"
            >
              {t("landing.cta")}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero background photo */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-[5] h-[760px] overflow-hidden">
        <img
          src={heroImg}
          alt={t("landing.heroAlt")}
          className="h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/85 to-slate-950" />
      </div>

      {/* Hero */}
      <section className="container relative mx-auto grid items-center gap-12 px-6 pt-36 pb-20 lg:grid-cols-2">
        <div className="text-center lg:text-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-sm font-semibold text-amber-300">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            {t("landing.badge")}
          </span>
          <h1 className="mt-6 text-5xl font-bold leading-tight tracking-tight text-white sm:text-6xl">
            {t("landing.tagline")}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-slate-400 lg:mx-0">
            {t("landing.heroDesc")}
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
            <Link
              to="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-8 py-4 text-lg font-bold text-slate-950 transition-transform hover:scale-[1.02] hover:bg-amber-300 sm:w-auto"
            >
              {t("landing.cta")}
              <ArrowRight className="h-5 w-5 rtl:rotate-180" strokeWidth={2} />
            </Link>
            <a
              href="#features"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-8 py-4 text-lg font-semibold text-slate-200 transition-colors hover:bg-white/5 sm:w-auto"
            >
              {t("landing.ctaSecondary")}
            </a>
          </div>
          <p className="mt-5 text-sm text-slate-500">{t("landing.trust")}</p>
        </div>

        {/* Hero visual — framed photo with floating live stat cards */}
        <div className="relative mx-auto mt-6 w-full max-w-md lg:mt-0">
          <div className="absolute -inset-10 rounded-full bg-amber-400/15 blur-3xl" />

          <div className="relative aspect-[4/5] rotate-2 overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl">
            <img
              src={showcaseImg}
              alt={t("landing.showcaseAlt")}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-slate-950/30" />
            <div className="absolute start-4 top-4 flex items-center gap-2 rounded-full bg-slate-950/70 px-3 py-1.5 backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-white">{t("landing.previewTitle")}</span>
            </div>
          </div>

          {/* Floating: temperature + status */}
          <div
            className="absolute -end-3 top-10 w-40 rounded-2xl border border-white/10 bg-slate-900/85 p-4 shadow-xl backdrop-blur-xl"
            style={{ animation: "floaty 5s ease-in-out infinite" }}
          >
            <div className="mb-1 flex items-center gap-1.5 text-slate-400">
              <Thermometer className="h-4 w-4" strokeWidth={1.75} />
              <span className="text-xs">{t("overview.metrics.temp")}</span>
            </div>
            <p className="text-2xl font-bold text-white">35°C</p>
            <span className="mt-2 inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
              {t("status.excellent")}
            </span>
          </div>

          {/* Floating: health + sparkline */}
          <div
            className="absolute -start-4 bottom-10 w-44 rounded-2xl border border-white/10 bg-slate-900/85 p-4 shadow-xl backdrop-blur-xl"
            style={{ animation: "floaty 6s ease-in-out infinite", animationDelay: "0.8s" }}
          >
            <div className="mb-1 flex items-center gap-1.5 text-slate-400">
              <Activity className="h-4 w-4" strokeWidth={1.75} />
              <span className="text-xs">{t("overview.metrics.activity")}</span>
            </div>
            <p className="text-2xl font-bold text-white">95%</p>
            <div className="mt-2 flex h-8 items-end gap-1">
              {[45, 62, 50, 78, 66, 88, 72, 95].map((h, i) => (
                <span key={i} className="flex-1 rounded-t bg-amber-400/70" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="border-y border-white/10 bg-slate-950/40">
        <div className="container mx-auto grid grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
          {stats.map(({ icon: Icon, value, key }) => (
            <div key={key} className="flex flex-col items-center text-center">
              <Icon className="mb-2 h-6 w-6 text-amber-300/80" strokeWidth={1.5} />
              <p className="text-3xl font-bold text-white">{value}</p>
              <p className="mt-1 text-sm text-slate-400">{t(`landing.stats.${key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Showcase */}
      <section className="container mx-auto px-6 py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-amber-400/10 blur-2xl" />
            <img
              src={heroImg}
              alt={t("landing.heroAlt")}
              className="relative aspect-[4/3] w-full rounded-3xl border border-white/10 object-cover shadow-2xl"
            />
          </div>
          <div className="text-center lg:text-start">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              {t("landing.showcaseTitle")}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-400">
              {t("landing.showcaseDesc")}
            </p>
            <ul className="mt-6 space-y-3">
              {(["temp", "sound", "alerts"] as const).map((k) => (
                <li key={k} className="flex items-center gap-3 lg:justify-start">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-amber-300">
                    ✓
                  </span>
                  <span className="text-slate-300">
                    {t(`landing.features.${k}.title`)} — {t(`landing.features.${k}.desc`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto scroll-mt-20 px-6 py-20">
        <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">
          {t("landing.statsTitle")}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-400">
          {t("landing.featuresTitle")}
        </p>
        <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, key }) => (
            <div key={key} className="group relative mx-auto h-64 w-56">
              <div
                className="absolute inset-0 bg-amber-400/5 transition-colors group-hover:bg-amber-400/10"
                style={{ clipPath: HEX_CLIP }}
              />
              <div
                className="absolute inset-[1.5px] flex flex-col items-center justify-center gap-3 bg-slate-900/80 p-6 text-center backdrop-blur"
                style={{ clipPath: HEX_CLIP }}
              >
                <Icon className="h-9 w-9 text-amber-300/80" strokeWidth={1.5} />
                <h3 className="text-lg font-bold text-white">
                  {t(`landing.features.${key}.title`)}
                </h3>
                <p className="text-sm text-slate-400">
                  {t(`landing.features.${key}.desc`)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="container mx-auto scroll-mt-20 px-6 py-20">
        <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">
          {t("landing.howTitle")}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-400">
          {t("landing.howSubtitle")}
        </p>
        <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, key }, i) => (
            <div
              key={key}
              className="relative rounded-3xl border border-white/10 bg-slate-900/60 p-7 text-center backdrop-blur"
            >
              <span className="absolute top-5 end-6 text-5xl font-bold text-white/5">
                {i + 1}
              </span>
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/10">
                <Icon className="h-7 w-7 text-amber-300/80" strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-bold text-white">
                {t(`landing.steps.${key}.title`)}
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {t(`landing.steps.${key}.desc`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container mx-auto px-6 py-16">
        <h2 className="mb-12 text-center text-3xl font-bold text-white">
          {t("landing.testimonialsTitle")}
        </h2>
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          {(["one", "two"] as const).map((id) => (
            <figure
              key={id}
              className="rounded-3xl border border-white/10 bg-slate-900/60 p-8 backdrop-blur"
            >
              <div className="mb-4 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/15 text-lg font-bold text-amber-300">
                  {t(`landing.testimonials.${id}.name`).charAt(0)}
                </div>
                <figcaption>
                  <p className="font-bold text-white">{t(`landing.testimonials.${id}.name`)}</p>
                  <p className="text-sm text-slate-400">{t(`landing.testimonials.${id}.role`)}</p>
                </figcaption>
              </div>
              <blockquote className="text-lg leading-relaxed text-slate-300">
                “{t(`landing.testimonials.${id}.text`)}”
              </blockquote>
            </figure>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-6 py-16">
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/20 bg-gradient-to-br from-amber-400/10 to-slate-900/40 p-10 text-center sm:p-16">
          <div className="absolute -top-16 start-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl" />
          <h2 className="relative text-3xl font-bold text-white sm:text-4xl">
            {t("landing.finalTitle")}
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-slate-300">
            {t("landing.finalDesc")}
          </p>
          <Link
            to="/login"
            className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-amber-400 px-8 py-4 text-lg font-bold text-slate-950 transition-transform hover:scale-[1.02] hover:bg-amber-300"
          >
            {t("landing.cta")}
            <ArrowRight className="h-5 w-5 rtl:rotate-180" strokeWidth={2} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <div className="flex items-center gap-2">
            <img src={logo} alt="" className="h-7 w-7 object-contain" />
            <span className="font-bold text-white">TechHive</span>
            <span className="text-sm text-slate-500">— {t("landing.footerTagline")}</span>
          </div>
          <p className="text-sm text-slate-500">© TechHive</p>
        </div>
      </footer>

      <style>{`
        @keyframes floaty {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
