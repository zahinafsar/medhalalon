import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function GuardianRelationsPage() {
  const session = await requireRole("GUARDIAN");
  const t = await getTranslations("Guardian");
  const tCommon = await getTranslations("Common");
  const tStatus = await getTranslations("Status");
  const guardian = await prisma.guardianProfile.findUnique({ where: { userId: session.user.id } });
  if (!guardian) return null;
  const relations = await prisma.guardianRelation.findMany({
    where: { guardianId: guardian.id },
    include: { student: { include: { user: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("myRelations")}</h1>
      {relations.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-slate-500">{t("noRelations")}</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {relations.map((r) => (
            <Link key={r.id} href={`/dashboard/guardian/relation/${r.id}`}>
              <Card className="hover:shadow-md transition">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {r.status === "ACTIVE" || r.status === "PAUSED" || r.status === "ENDED"
                        ? r.student.user.name
                        : `#${r.student.id.slice(0, 6)} (${t("anonymous").toLowerCase()})`}
                    </div>
                    <div className="text-xs text-slate-500">{r.student.institution || tCommon("dash")} · {r.student.subject || tCommon("dash")}</div>
                  </div>
                  <Badge variant={r.status === "ACTIVE" ? "green" : r.status === "PENDING" ? "amber" : "slate"}>{tStatus(r.status as "ACTIVE")}</Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
