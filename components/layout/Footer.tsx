import Link from "next/link";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("Common");
  const nav = useTranslations("Nav");
  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-8 grid gap-6 md:grid-cols-3 text-sm">
        <div>
          <div className="font-semibold text-slate-900">{t("appName")}</div>
          <div className="text-slate-500 mt-1">{t("tagline")}</div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-600">
          <Link href="/about" className="hover:text-blue-700">{nav("about")}</Link>
          <Link href="/how-it-works" className="hover:text-blue-700">{nav("howItWorks")}</Link>
          <Link href="/impact" className="hover:text-blue-700">{nav("impact")}</Link>
          <Link href="/contact" className="hover:text-blue-700">{nav("contact")}</Link>
        </div>
        <div className="text-slate-400 md:text-right">© {new Date().getFullYear()} MedhaLalon</div>
      </div>
    </footer>
  );
}
