import { useEffect } from "react";
import { Outlet, Navigate, useLocation } from "react-router";
import { useConvexAuth, useQuery, useMutation } from "convex/react";
import { useTranslation } from "react-i18next";
import { api } from "../../../convex/_generated/api";
import { setLanguage } from "../../i18n";
import { Background } from "./ui-kit/Background";
import { Navigation } from "./Navigation";

function FullScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Background />
      {children}
    </div>
  );
}

function Spinner() {
  return (
    <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-400" />
  );
}

/**
 * Auth-gated app shell. Uses the `useConvexAuth` hook (not the
 * <Authenticated>/<Unauthenticated> wrapper components) so this route element
 * re-renders on every navigation and its <Outlet/> swaps correctly.
 */
export function Layout() {
  const { t } = useTranslation();
  const location = useLocation();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const settings = useQuery(api.settings.get, isAuthenticated ? {} : "skip");
  const ensureSeeded = useMutation(api.seed.ensureSeeded);

  // Reset scroll on route change.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Apply the user's saved language once settings load.
  useEffect(() => {
    if (settings?.language) setLanguage(settings.language);
  }, [settings?.language]);

  // Idempotently seed demo data for brand-new users.
  useEffect(() => {
    if (settings && !settings.seeded) void ensureSeeded();
  }, [settings, ensureSeeded]);

  if (isLoading) {
    return (
      <FullScreen>
        <Spinner />
      </FullScreen>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (settings === undefined || !settings.seeded) {
    return (
      <FullScreen>
        <div className="flex flex-col items-center gap-4 text-slate-300">
          <Spinner />
          {settings && !settings.seeded && <p>{t("common.preparing")}</p>}
        </div>
      </FullScreen>
    );
  }

  return (
    <div className="min-h-screen">
      <Background />
      <Navigation />
      <main className="pt-16">
        <Outlet />
      </main>
    </div>
  );
}
