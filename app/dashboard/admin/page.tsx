import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function AdminDashboard() {
  await requireRole("ADMIN");
  const t = await getTranslations("Admin");

  const [students, guardians, pendingReq, activeRel, pendingDocs, openRisk] = await Promise.all([
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { role: "GUARDIAN" } }),
    prisma.supportRequest.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
    prisma.guardianRelation.count({ where: { status: "ACTIVE" } }),
    prisma.document.count({ where: { verified: false } }),
    prisma.riskAlert.count({ where: { resolved: false } }),
  ]);

  const stats: { label: string; value: number; href: string }[] = [
    { label: t("students"), value: students, href: "/dashboard/admin/users" },
    { label: t("guardians"), value: guardians, href: "/dashboard/admin/users" },
    { label: t("pendingRequests"), value: pendingReq, href: "/dashboard/admin/requests" },
    { label: t("activeRelations"), value: activeRel, href: "/dashboard/admin/matching" },
    { label: t("documentsToVerify"), value: pendingDocs, href: "/dashboard/admin/verifications" },
    { label: t("openRiskAlerts"), value: openRisk, href: "/dashboard/admin/risk" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("dashboardTitle")}</h1>
        <p className="text-sm text-slate-500">{t("stats")}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="hover:shadow-md transition">
              <CardHeader><CardTitle className="text-sm text-slate-500 font-medium">{s.label}</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold text-blue-700">{s.value}</div></CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline"><Link href="/dashboard/admin/requests">{t("reviewRequests")}</Link></Button>
        <Button asChild variant="outline"><Link href="/dashboard/admin/verifications">{t("verifyDocuments")}</Link></Button>
        <Button asChild variant="outline"><Link href="/dashboard/admin/matching">{t("matchStudents")}</Link></Button>
        <Button asChild variant="outline"><Link href="/dashboard/admin/reports">{t("reportsBtn")}</Link></Button>
      </div>
    </div>
  );
}
