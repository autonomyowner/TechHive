import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useTranslation } from "react-i18next";
import { Languages, Loader2 } from "lucide-react";
import { Background } from "../components/ui-kit/Background";
import { setLanguage } from "../../i18n";
import { useLang } from "../../shared/useLang";
import logo from "../../imports/pixelcut-export-removebg-preview.png";

function AuthForm() {
  const { t } = useTranslation();
  const lang = useLang();
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(false);
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    form.set("flow", flow);
    try {
      await signIn("password", form);
      navigate("/overview");
    } catch {
      setError(true);
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 text-white placeholder-slate-500 outline-none transition-colors focus:border-amber-400/60";

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <Background />
      <button
        onClick={() => setLanguage(lang === "ar" ? "en" : "ar")}
        className="absolute top-5 end-5 flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
      >
        <Languages className="h-4 w-4" strokeWidth={1.75} />
        {lang === "ar" ? "EN" : "ع"}
      </button>

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/60 p-8 backdrop-blur-xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <img src={logo} alt="" className="mb-3 h-14 w-14 object-contain" />
          <h1 className="text-2xl font-bold text-white">TechHive</h1>
          <p className="mt-1 text-sm text-slate-400">{t("auth.tagline")}</p>
        </div>

        <h2 className="mb-5 text-center text-lg font-semibold text-amber-300">
          {flow === "signIn" ? t("auth.signInTitle") : t("auth.signUpTitle")}
        </h2>

        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          {flow === "signUp" && (
            <input
              name="name"
              type="text"
              required
              placeholder={t("auth.name")}
              className={inputClass}
            />
          )}
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={t("auth.email")}
            className={inputClass}
          />
          <input
            name="password"
            type="password"
            required
            autoComplete={flow === "signIn" ? "current-password" : "new-password"}
            placeholder={t("auth.password")}
            className={inputClass}
          />

          {error && <p className="text-sm text-rose-400">{t("auth.error")}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 font-bold text-slate-950 transition-colors hover:bg-amber-300 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting
              ? t("auth.submitting")
              : flow === "signIn"
                ? t("auth.signInCta")
                : t("auth.signUpCta")}
          </button>
        </form>

        <button
          onClick={() => {
            setError(false);
            setFlow((f) => (f === "signIn" ? "signUp" : "signIn"));
          }}
          className="mt-5 w-full text-center text-sm text-slate-400 hover:text-amber-300"
        >
          {flow === "signIn" ? t("auth.noAccount") : t("auth.haveAccount")}
        </button>
      </div>
    </div>
  );
}

export function AuthPage() {
  return (
    <>
      <AuthLoading>
        <div className="flex min-h-screen items-center justify-center">
          <Background />
          <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
        </div>
      </AuthLoading>
      <Authenticated>
        <Navigate to="/overview" replace />
      </Authenticated>
      <Unauthenticated>
        <AuthForm />
      </Unauthenticated>
    </>
  );
}
