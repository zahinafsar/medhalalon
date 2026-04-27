"use client";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { Globe } from "lucide-react";

async function setLocaleCookie(locale: "en" | "bn") {
  document.cookie = `medha-locale=${locale}; path=/; max-age=${60 * 60 * 24 * 365}`;
}

export function LanguageSwitcher() {
  const t = useTranslations("Common");
  const [pending, start] = useTransition();

  const change = (locale: "en" | "bn") =>
    start(async () => {
      await setLocaleCookie(locale);
      window.location.reload();
    });

  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1 py-0.5 text-xs">
      <Globe className="h-3 w-3 text-slate-400 mx-1" aria-hidden />
      <button
        onClick={() => change("en")}
        disabled={pending}
        className="rounded px-2 py-0.5 hover:bg-slate-100"
      >
        {t("english")}
      </button>
      <button
        onClick={() => change("bn")}
        disabled={pending}
        className="rounded px-2 py-0.5 hover:bg-slate-100"
      >
        {t("bangla")}
      </button>
    </div>
  );
}
