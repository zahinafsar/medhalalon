import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MatchingClient } from "./client";

export default async function AdminMatchingPage() {
  await requireRole("ADMIN");
  const t = await getTranslations("Admin");
  const tStatus = await getTranslations("Status");

  const [pendingRelations, approvedStudents, guardians] = await Promise.all([
    prisma.guardianRelation.findMany({
      where: { status: "PENDING" },
      include: {
        student: { include: { user: true } },
        guardian: { include: { user: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.studentProfile.findMany({
      where: {
        supportRequests: { some: { status: "APPROVED" } },
        relations: { none: { status: { in: ["ACTIVE", "PENDING"] } } },
      },
      include: { user: true, supportRequests: { where: { status: "APPROVED" }, take: 1 } },
      take: 100,
    }),
    prisma.guardianProfile.findMany({
      where: { profileComplete: true },
      include: { user: true, _count: { select: { relations: { where: { status: "ACTIVE" } } } } },
      take: 100,
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("matchingTool")}</h1>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-700">{t("pendingRelationsHeading")}</h2>
        {pendingRelations.length === 0 ? (
          <Card><CardContent className="p-4 text-sm text-slate-500">{t("noPendingOffers")}</CardContent></Card>
        ) : (
          <div className="grid gap-2">
            {pendingRelations.map((r) => (
              <Card key={r.id}>
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div className="text-sm">
                    <span className="font-medium">{r.guardian.user.name}</span>
                    <span className="text-slate-500"> {t("wantsToSupport")} </span>
                    <span className="font-medium">{r.student.user.name}</span>
                  </div>
                  <Badge variant="amber">{tStatus("PENDING")}</Badge>
                  <MatchingClient mode="approve" relationId={r.id} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-700">{t("approvedAwaitingMatch")}</h2>
        <MatchingClient
          mode="manual"
          students={approvedStudents.map((s) => ({
            id: s.id,
            name: s.user.name,
            district: s.district ?? "",
            subject: s.subject ?? "",
            need: s.supportRequests[0]?.neededSupport ?? [],
          }))}
          guardians={guardians.map((g) => ({
            id: g.id,
            name: g.user.name,
            district: g.district ?? "",
            occupation: g.occupation ?? "",
            activeCount: g._count.relations,
          }))}
        />
      </section>
    </div>
  );
}
