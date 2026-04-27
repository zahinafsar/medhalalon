import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { Heart } from "lucide-react";

export async function Navbar() {
  const session = await auth();
  const t = await getTranslations("Nav");
  const tCommon = await getTranslations("Common");
  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <Heart className="h-5 w-5 text-blue-600" />
          <span>{tCommon("appName")}</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-700">
          <Link href="/how-it-works" className="hover:text-blue-700">{t("howItWorks")}</Link>
          <Link href="/impact" className="hover:text-blue-700">{t("impact")}</Link>
          <Link href="/about" className="hover:text-blue-700">{t("about")}</Link>
          <Link href="/contact" className="hover:text-blue-700">{t("contact")}</Link>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {session?.user ? (
            <Button asChild size="sm">
              <Link href="/dashboard">{t("dashboard")}</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/auth/login">{t("login")}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/auth/register">{t("register")}</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
