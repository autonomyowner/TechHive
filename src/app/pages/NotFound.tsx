import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Background } from "../components/ui-kit/Background";

export function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <Background />
      <div className="text-center">
        <h1 className="mb-3 text-7xl font-bold text-amber-300">
          {t("notFound.code")}
        </h1>
        <p className="mb-8 text-xl text-slate-300">{t("notFound.message")}</p>
        <Link
          to="/"
          className="rounded-full bg-amber-400 px-8 py-3 font-bold text-slate-950 transition-colors hover:bg-amber-300"
        >
          {t("notFound.home")}
        </Link>
      </div>
    </div>
  );
}
