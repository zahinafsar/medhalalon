import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function StudentRelationPage() {
  const session = await requireRole("STUDENT");
  const t = await getTranslations("Student");
  const tFlags = await getTranslations("Flags");
  const tStatus = await getTranslations("Status");
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      relations: {
        include: { guardian: { include: { user: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!profile) return null;

  const active = profile.relations.find((r) => r.status === "ACTIVE");
  const pending = profile.relations.filter((r) => r.status === "PENDING");
  const past = profile.relations.filter((r) => ["PAUSED", "ENDED"].includes(r.status));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("myGuardianTitle")}</h1>

      {active ? (
        <Card>
          <CardHeader>
            <CardTitle>{active.guardian.user.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="text-slate-700">{active.guardian.occupation} {active.guardian.organization ? `· ${active.guardian.organization}` : ""}</div>
            <div className="text-slate-500">{active.guardian.district}</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Flag label={tFlags("mentorshipActive")} on={active.mentorshipActive} />
              <Flag label={tFlags("housingFood")} on={active.housingActive} />
              <Flag label={tFlags("careerCounseling")} on={active.careerCounselingActive} />
              <Flag label={`${tFlags("advocacy")}: ${active.advocacyStatus}`} on={active.advocacyStatus !== "NONE"} />
              <Flag label={`${tFlags("training")}: ${active.trainingStatus}`} on={active.trainingStatus !== "NONE"} />
              <Flag label={`${tFlags("jobPlacement")}: ${active.jobPlacementStatus}`} on={active.jobPlacementStatus !== "NONE"} />
            </div>
            <Button asChild size="sm" className="mt-3">
              <Link href={`/dashboard/messages?with=${active.guardian.userId}`}>{t("messageGuardian")}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card><CardContent className="p-6 text-sm text-slate-500">{t("noGuardian")}</CardContent></Card>
      )}

      {pending.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-700">{t("pendingHeading")}</h2>
          {pending.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-4 flex justify-between items-center">
                <span className="text-sm">{t("pendingExplain")}</span>
                <Badge variant="amber">{tStatus("PENDING")}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {past.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-700">{t("pastHeading")}</h2>
          {past.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-4 flex justify-between items-center">
                <span className="text-sm text-slate-700">{r.guardian.user.name}</span>
                <Badge variant="slate">{tStatus(r.status as "PAUSED")}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function Flag({ label, on }: { label: string; on: boolean }) {
  return (
    <div className={`rounded-md px-2 py-1 ${on ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-500"}`}>
      {label}
    </div>
  );
}
