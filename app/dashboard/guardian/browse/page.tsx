import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ageRange } from "@/lib/utils";
import { OfferButton } from "./offer-button";

export default async function GuardianBrowsePage() {
  const session = await requireRole("GUARDIAN");
  const t = await getTranslations("Guardian");
  const tSup = await getTranslations("SupportType");
  const tUrg = await getTranslations("Urgency");
  const tTier = await getTranslations("FinancialTier");
  const guardian = await prisma.guardianProfile.findUnique({ where: { userId: session.user.id } });
  if (!guardian) return null;

  const requests = await prisma.supportRequest.findMany({
    where: {
      status: { in: ["APPROVED", "MATCHED"] },
      student: {
        relations: { none: { status: { in: ["ACTIVE", "PENDING"] } } },
      },
    },
    include: { student: true },
    orderBy: [{ urgency: "desc" }, { createdAt: "asc" }],
    take: 50,
  });

  const offered = await prisma.guardianRelation.findMany({
    where: { guardianId: guardian.id },
    select: { studentId: true },
  });
  const offeredSet = new Set(offered.map((o) => o.studentId));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("browseTitle")}</h1>
        <p className="text-sm text-slate-500">{t("anonymizedNote")}</p>
      </div>
      {requests.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-slate-500">{t("browseEmpty")}</CardContent></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-slate-700">{t("anonymous")} · #{r.student.id.slice(0, 6)}</div>
                  <Badge variant={r.urgency === "HIGH" ? "red" : r.urgency === "MEDIUM" ? "amber" : "slate"}>{tUrg(r.urgency)}</Badge>
                </div>
                <div className="text-xs text-slate-500">
                  {r.student.district || "—"} · {r.student.year || "—"} · {r.student.subject || "—"}
                  {r.student.dob ? ` · ${t("ageLabel")} ${ageRange(r.student.dob)}` : ""}
                </div>
                <div className="text-sm text-slate-700 line-clamp-3">{r.narrative}</div>
                <div className="flex flex-wrap gap-1">
                  {r.neededSupport.map((s) => (
                    <Badge key={s} variant="blue">{tSup(`${s}_SHORT` as "MENTORSHIP_SHORT")}</Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <Badge variant="slate">{tTier(r.student.financialTier)}</Badge>
                  {offeredSet.has(r.student.id) ? (
                    <span className="text-xs text-slate-500">{t("alreadyRequested")}</span>
                  ) : (
                    <OfferButton studentProfileId={r.student.id} />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
