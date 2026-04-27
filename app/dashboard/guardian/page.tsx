import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function GuardianDashboard() {
  const session = await requireRole("GUARDIAN");
  const t = await getTranslations("Guardian");
  const tCommon = await getTranslations("Common");
  const tStatus = await getTranslations("Status");
  const profile = await prisma.guardianProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      relations: {
        include: { student: { include: { user: true } } },
        orderBy: { updatedAt: "desc" },
      },
    },
  });
  if (!profile) return null;

  const active = profile.relations.filter((r) => r.status === "ACTIVE");
  const pending = profile.relations.filter((r) => r.status === "PENDING");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("dashboardTitle")}</h1>
        <p className="text-sm text-slate-500">{tCommon("welcome")}, {session.user.name}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm text-slate-500 font-medium">{t("supportedCount")}</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-blue-700">{active.length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-slate-500 font-medium">{t("pendingRelationsLabel")}</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-amber-600">{pending.length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-slate-500 font-medium">{t("profileCardLabel")}</CardTitle></CardHeader>
          <CardContent>
            <div className="text-sm">{profile.profileComplete ? tCommon("complete") : tCommon("incomplete")}</div>
            <Button asChild variant="link" className="px-0 h-auto mt-2"><Link href="/dashboard/guardian/profile">{t("editProfile")}</Link></Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("activeRelationsHeading")}</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {active.length === 0 ? (
            <div className="text-sm text-slate-500">{t("noActiveRelations")} <Link href="/dashboard/guardian/browse" className="text-blue-700 hover:underline">{t("browseStudents")}</Link></div>
          ) : (
            active.map((r) => (
              <Link key={r.id} href={`/dashboard/guardian/relation/${r.id}`} className="flex items-center justify-between rounded-md border border-slate-200 p-3 hover:bg-slate-50">
                <div>
                  <div className="text-sm font-medium text-slate-900">{r.student.user.name}</div>
                  <div className="text-xs text-slate-500">{r.student.institution} · {r.student.subject}</div>
                </div>
                <Badge variant="green">{tStatus(r.status as "ACTIVE")}</Badge>
              </Link>
            ))
          )}
        </CardContent>
      </Card>

      {pending.length > 0 && (
        <Card>
          <CardHeader><CardTitle>{t("pendingRelationsHeading")}</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {pending.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-md border border-slate-200 p-3">
                <div className="text-sm text-slate-700">{t("awaitingApproval", { id: r.studentId.slice(0, 6) })}</div>
                <Badge variant="amber">{tStatus("PENDING")}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
