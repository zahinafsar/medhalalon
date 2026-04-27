import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminReportsPage() {
  await requireRole("ADMIN");
  const t = await getTranslations("Admin");
  const tStatus = await getTranslations("Status");
  const tUrg = await getTranslations("Urgency");

  const [byStatus, byUrgency, jobsPlaced, totalActive] = await Promise.all([
    prisma.supportRequest.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.supportRequest.groupBy({ by: ["urgency"], _count: { _all: true } }),
    prisma.guardianRelation.count({ where: { jobPlacementStatus: "PLACED" } }),
    prisma.guardianRelation.count({ where: { status: "ACTIVE" } }),
  ]);

  const flagBreakdown = await prisma.guardianRelation.findMany({
    where: { status: "ACTIVE" },
    select: {
      mentorshipActive: true,
      housingActive: true,
      careerCounselingActive: true,
      advocacyStatus: true,
      trainingStatus: true,
      jobPlacementStatus: true,
    },
  });

  const flags = {
    mentorship: flagBreakdown.filter((r) => r.mentorshipActive).length,
    housing: flagBreakdown.filter((r) => r.housingActive).length,
    counseling: flagBreakdown.filter((r) => r.careerCounselingActive).length,
    advocacy: flagBreakdown.filter((r) => r.advocacyStatus !== "NONE").length,
    training: flagBreakdown.filter((r) => r.trainingStatus !== "NONE").length,
    job: flagBreakdown.filter((r) => r.jobPlacementStatus !== "NONE").length,
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("reports")}</h1>

      <Card>
        <CardHeader><CardTitle>{t("reportsByStatus")}</CardTitle></CardHeader>
        <CardContent>
          <Bars items={byStatus.map((b) => ({ label: tStatus(b.status as "SUBMITTED"), value: b._count._all }))} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("reportsByUrgency")}</CardTitle></CardHeader>
        <CardContent>
          <Bars items={byUrgency.map((b) => ({ label: tUrg(b.urgency), value: b._count._all }))} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("reportsFlagPrevalence")}</CardTitle></CardHeader>
        <CardContent>
          <Bars
            items={[
              { label: t("flagMentorship"), value: flags.mentorship },
              { label: t("flagHousing"), value: flags.housing },
              { label: t("flagCounseling"), value: flags.counseling },
              { label: t("flagAdvocacy"), value: flags.advocacy },
              { label: t("flagTraining"), value: flags.training },
              { label: t("flagJob"), value: flags.job },
            ]}
          />
          <p className="mt-3 text-xs text-slate-500">{t("reportsOutCount", { n: totalActive })}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("reportsOutcomes")}</CardTitle></CardHeader>
        <CardContent className="text-sm">
          <div className="flex justify-between"><span>{t("reportsActiveRelations")}</span><span className="font-semibold">{totalActive}</span></div>
          <div className="flex justify-between"><span>{t("reportsStudentsPlaced")}</span><span className="font-semibold">{jobsPlaced}</span></div>
        </CardContent>
      </Card>
    </div>
  );
}

function Bars({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="space-y-2">
      {items.map((i) => (
        <div key={i.label} className="flex items-center gap-3">
          <div className="w-32 shrink-0 text-xs text-slate-600">{i.label}</div>
          <div className="flex-1 bg-slate-100 rounded">
            <div
              className="h-3 rounded bg-blue-600"
              style={{ width: `${Math.max(2, (i.value / max) * 100)}%` }}
            />
          </div>
          <div className="w-10 text-right text-xs text-slate-600">{i.value}</div>
        </div>
      ))}
    </div>
  );
}
