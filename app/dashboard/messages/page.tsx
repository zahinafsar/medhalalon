import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { MessagesClient } from "./client";

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ with?: string }> }) {
  const session = await requireSession();
  const t = await getTranslations("Messages");
  const tRoles = await getTranslations("Roles");
  const { with: withUserId } = await searchParams;

  const partners = await partnersFor(session.user.id, session.user.role, tRoles);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">{t("title")}</h1>
      <div className="grid gap-4 md:grid-cols-[260px_1fr]">
        <Card>
          <CardContent className="p-2">
            {partners.length === 0 ? (
              <div className="p-4 text-sm text-slate-500">{t("noActiveThreads")}</div>
            ) : (
              <ul className="space-y-1">
                {partners.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/dashboard/messages?with=${p.id}`}
                      className={`block rounded-md px-3 py-2 text-sm ${withUserId === p.id ? "bg-blue-50 text-blue-700" : "hover:bg-slate-50 text-slate-700"}`}
                    >
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-slate-500">{p.role}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0 h-[60vh]">
            {withUserId ? (
              <MessagesClient withUserId={withUserId} />
            ) : (
              <div className="p-6 text-sm text-slate-500">{t("selectThread")}</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

async function partnersFor(
  userId: string,
  role: string,
  tRoles: Awaited<ReturnType<typeof getTranslations<"Roles">>>,
) {
  if (role === "STUDENT") {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId },
      include: { relations: { where: { status: "ACTIVE" }, include: { guardian: { include: { user: true } } } } },
    });
    return (profile?.relations ?? []).map((r) => ({ id: r.guardian.userId, name: r.guardian.user.name, role: tRoles("GUARDIAN") }));
  }
  if (role === "GUARDIAN") {
    const profile = await prisma.guardianProfile.findUnique({
      where: { userId },
      include: { relations: { where: { status: "ACTIVE" }, include: { student: { include: { user: true } } } } },
    });
    return (profile?.relations ?? []).map((r) => ({ id: r.student.userId, name: r.student.user.name, role: tRoles("STUDENT") }));
  }
  const users = await prisma.user.findMany({
    where: { role: { in: ["STUDENT", "GUARDIAN"] } },
    take: 20,
  });
  return users.map((u) => ({ id: u.id, name: u.name, role: tRoles(u.role) }));
}
