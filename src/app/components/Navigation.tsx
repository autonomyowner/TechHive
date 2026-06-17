import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useMutation } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useTranslation } from "react-i18next";
import {
  Home,
  LayoutDashboard,
  Activity,
  MapPin,
  Settings as SettingsIcon,
  Languages,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { setLanguage } from "../../i18n";
import { useLang } from "../../shared/useLang";
import logo from "../../imports/pixelcut-export-removebg-preview.png";

export function Navigation() {
  const location = useLocation();
  const { t } = useTranslation();
  const lang = useLang();
  const { signOut } = useAuthActions();
  const updateSettings = useMutation(api.settings.update);
  const [open, setOpen] = useState(false);

  const navItems = [
    { path: "/overview", icon: LayoutDashboard, label: t("nav.overview") },
    { path: "/maps", icon: MapPin, label: t("nav.map") },
    { path: "/disease", icon: Activity, label: t("nav.disease") },
    { path: "/settings", icon: SettingsIcon, label: t("nav.settings") },
  ];

  function toggleLang() {
    const next = lang === "ar" ? "en" : "ar";
    setLanguage(next);
    void updateSettings({ language: next });
  }

  const linkClass = (active: boolean) =>
    `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
      active
        ? "bg-amber-400/15 text-amber-300"
        : "text-slate-300 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="container mx-auto flex items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/overview" className="flex items-center gap-2">
          <img src={logo} alt="" className="h-9 w-9 object-contain" />
          <span className="text-xl font-bold text-white">TechHive</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.path);
            return (
              <Link key={item.path} to={item.path} className={linkClass(active)}>
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
            aria-label={t("settings.language")}
          >
            <Languages className="h-4 w-4" strokeWidth={1.75} />
            <span>{lang === "ar" ? "EN" : "ع"}</span>
          </button>
          <button
            onClick={() => void signOut()}
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-slate-300 transition-colors hover:bg-white/5 hover:text-white md:flex"
            aria-label={t("common.signOut")}
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            onClick={() => setOpen((v) => !v)}
            className="rounded-full p-2 text-slate-300 hover:bg-white/5 hover:text-white md:hidden"
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/10 bg-slate-950/95 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setOpen(false)}
                  className={linkClass(active)}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              onClick={() => void signOut()}
              className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
              <span>{t("common.signOut")}</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
