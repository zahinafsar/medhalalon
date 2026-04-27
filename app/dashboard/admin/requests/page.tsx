import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RequestActions } from "./actions";

export default async function AdminRequestsPage() {
  await requireRole("ADMIN");
  const t = await getTranslations("Admin");
  const tStatus = await getTranslations("Status");
  const tUrg = await getTranslations("Urgency");
  const tSup = await getTranslations("SupportType");
  const tCommon = await getTranslations("Common");
  const requests = await prisma.supportRequest.findMany({
    where: { status: { in: ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"] } },
    include: { student: { include: { user: true } } },
    orderBy: [{ status: "asc" }, { urgency: "desc" }, { createdAt: "asc" }],
    take: 100,
  });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("requestQueue")}</h1>
      {requests.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-slate-500">{t("noRequestsInQueue")}</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {requests.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{r.student.user.name}</div>
                    <div className="text-xs text-slate-500">{r.student.district || tCommon("dash")} · {r.student.institution || tCommon("dash")} · {r.student.subject || tCommon("dash")}</div>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={r.urgency === "HIGH" ? "red" : r.urgency === "MEDIUM" ? "amber" : "slate"}>{tUrg(r.urgency)}</Badge>
                    <Badge variant="blue">{tStatus(r.status as "SUBMITTED")}</Badge>
                  </div>
                </div>
                <div className="text-sm text-slate-700">{r.narrative}</div>
                <div className="flex flex-wrap gap-1">
                  {r.neededSupport.map((s) => (
                    <Badge key={s} variant="slate">{tSup(`${s}_SHORT` as "MENTORSHIP_SHORT")}</Badge>
                  ))}
                </div>
                <RequestActions id={r.id} currentStatus={r.status} adminNote={r.adminNote ?? ""} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
