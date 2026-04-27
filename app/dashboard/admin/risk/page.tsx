import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScanButton } from "./scan-button";

export default async function AdminRiskPage() {
  await requireRole("ADMIN");
  const t = await getTranslations("Admin");
  const alerts = await prisma.riskAlert.findMany({
    where: { resolved: false },
    include: { student: { include: { user: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">{t("riskAlerts")}</h1>
        <ScanButton />
      </div>
      {alerts.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-slate-500">{t("noOpenAlerts")}</CardContent></Card>
      ) : (
        <div className="grid gap-2">
          {alerts.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-slate-900">{a.student.user.name}</div>
                  <div className="text-xs text-slate-500">{a.reason}</div>
                </div>
                <Badge variant={a.level === "HIGH" ? "red" : a.level === "MEDIUM" ? "amber" : "slate"}>{a.level}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
