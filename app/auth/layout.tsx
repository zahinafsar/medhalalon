import Link from "next/link";
import { Heart } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const tCommon = await getTranslations("Common");
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Heart className="h-5 w-5 text-blue-600" />
            <span>{tCommon("appName")}</span>
          </Link>
          <LanguageSwitcher />
        </div>
      </header>
      <main className="flex-1 grid place-items-center px-4 py-12">{children}</main>
    </div>
  );
}
