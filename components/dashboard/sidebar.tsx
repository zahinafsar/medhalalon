"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  User,
  FileText,
  HandHeart,
  Users,
  MessageSquare,
  Bell,
  Trophy,
  Sparkles,
  ShieldCheck,
  ListChecks,
  GitMerge,
  BarChart3,
  AlertTriangle,
  LogOut,
  Heart,
} from "lucide-react";
import type { Role } from "@prisma/client";
import { cn } from "@/lib/utils";

type NavItem = { href: string; key: string; icon: React.ComponentType<{ className?: string }> };

const STUDENT_NAV: NavItem[] = [
  { href: "/dashboard/student", key: "overview", icon: LayoutDashboard },
  { href: "/dashboard/student/profile", key: "profile", icon: User },
  { href: "/dashboard/student/documents", key: "documents", icon: FileText },
  { href: "/dashboard/student/request", key: "request", icon: HandHeart },
  { href: "/dashboard/student/relation", key: "relation", icon: Users },
  { href: "/dashboard/messages", key: "messages", icon: MessageSquare },
  { href: "/dashboard/notifications", key: "notifications", icon: Bell },
  { href: "/dashboard/leaderboard", key: "leaderboard", icon: Trophy },
  { href: "/dashboard/student/become-guardian", key: "becomeGuardian", icon: Sparkles },
];

const GUARDIAN_NAV: NavItem[] = [
  { href: "/dashboard/guardian", key: "overview", icon: LayoutDashboard },
  { href: "/dashboard/guardian/profile", key: "profile", icon: User },
  { href: "/dashboard/guardian/browse", key: "browse", icon: Users },
  { href: "/dashboard/guardian/relations", key: "relations", icon: HandHeart },
  { href: "/dashboard/messages", key: "messages", icon: MessageSquare },
  { href: "/dashboard/notifications", key: "notifications", icon: Bell },
  { href: "/dashboard/leaderboard", key: "leaderboard", icon: Trophy },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard/admin", key: "overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", key: "users", icon: Users },
  { href: "/dashboard/admin/requests", key: "requests", icon: ListChecks },
  { href: "/dashboard/admin/verifications", key: "verifications", icon: ShieldCheck },
  { href: "/dashboard/admin/matching", key: "matching", icon: GitMerge },
  { href: "/dashboard/admin/reports", key: "reports", icon: BarChart3 },
  { href: "/dashboard/admin/risk", key: "risk", icon: AlertTriangle },
  { href: "/dashboard/notifications", key: "notifications", icon: Bell },
];

function navFor(role: Role) {
  if (role === "STUDENT") return STUDENT_NAV;
  if (role === "GUARDIAN") return GUARDIAN_NAV;
  return ADMIN_NAV;
}

export function Sidebar({ role, name }: { role: Role; name: string }) {
  const t = useTranslations("Sidebar");
  const tCommon = useTranslations("Common");
  const tRoles = useTranslations("Roles");
  const pathname = usePathname();
  const items = navFor(role);

  return (
    <aside className="hidden md:flex md:w-64 flex-col border-r border-slate-200 bg-white">
      <div className="px-6 py-5 border-b border-slate-100">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <Heart className="h-5 w-5 text-blue-600" />
          <span>{tCommon("appName")}</span>
        </Link>
        <div className="mt-3 text-xs text-slate-500">{name}</div>
        <div className="text-xs font-medium text-blue-700">{tRoles(role)}</div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition",
                active ? "bg-blue-50 text-blue-700 font-medium" : "text-slate-700 hover:bg-slate-50"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{t(item.key as "overview")}</span>
            </Link>
          );
        })}
      </nav>
      <div className="px-3 py-3 border-t border-slate-100">
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          <span>{tCommon("logOut")}</span>
        </button>
      </div>
    </aside>
  );
}
