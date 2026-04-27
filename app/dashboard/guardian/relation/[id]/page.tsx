import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RelationFlags } from "@/components/relation/RelationFlags";

export default async function GuardianRelationDetail({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireRole("GUARDIAN");
  const t = await getTranslations("Guardian");
  const tStatus = await getTranslations("Status");
  const { id } = await params;
  const relation = await prisma.guardianRelation.findUnique({
    where: { id },
    include: { student: { include: { user: true } }, guardian: true },
  });
  if (!relation || relation.guardian.userId !== session.user.id) notFound();

  const isActive = relation.status === "ACTIVE";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isActive || relation.status === "PAUSED" || relation.status === "ENDED"
              ? relation.student.user.name
              : `${t("anonymous")} #${relation.student.id.slice(0, 6)}`}
          </h1>
          <div className="text-sm text-slate-500">{relation.student.institution} · {relation.student.subject}</div>
        </div>
        <Badge variant={isActive ? "green" : relation.status === "PENDING" ? "amber" : "slate"}>{tStatus(relation.status as "ACTIVE")}</Badge>
      </div>

      {!isActive && (
        <Card><CardContent className="p-4 text-sm text-slate-500">{t("relationNotActive")}</CardContent></Card>
      )}

      {isActive && (
        <>
          <Card>
            <CardHeader><CardTitle>{t("supportFlags")}</CardTitle></CardHeader>
            <CardContent>
              <RelationFlags
                relationId={relation.id}
                initial={{
                  mentorshipActive: relation.mentorshipActive,
                  advocacyStatus: relation.advocacyStatus,
                  trainingStatus: relation.trainingStatus,
                  housingActive: relation.housingActive,
                  careerCounselingActive: relation.careerCounselingActive,
                  jobPlacementStatus: relation.jobPlacementStatus,
                  notes: relation.notes ?? "",
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>{t("communication")}</CardTitle></CardHeader>
            <CardContent>
              <Button asChild>
                <Link href={`/dashboard/messages?with=${relation.student.userId}`}>{t("openMessageThread")}</Link>
              </Button>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
