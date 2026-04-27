import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth-utils";
import { Sidebar } from "@/components/dashboard/sidebar";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { NotificationBell } from "@/components/layout/NotificationBell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const tCommon = await getTranslations("Common");

  return (
    <div className="flex min-h-screen">
      <Sidebar role={session.user.role} name={session.user.name} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden border-b border-slate-200 bg-white h-14 flex items-center justify-between px-4">
          <div className="font-semibold text-slate-900">{tCommon("appName")}</div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <LanguageSwitcher />
          </div>
        </header>
        <header className="hidden md:flex border-b border-slate-200 bg-white h-14 items-center justify-end px-6 gap-2">
          <NotificationBell />
          <LanguageSwitcher />
        </header>
        <main className="flex-1 p-4 md:p-8 w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
