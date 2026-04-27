import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VerifyButtons } from "./buttons";

export default async function AdminVerificationsPage() {
  await requireRole("ADMIN");
  const t = await getTranslations("Admin");
  const tCommon = await getTranslations("Common");
  const tDoc = await getTranslations("DocumentType");
  const tRoles = await getTranslations("Roles");
  const docs = await prisma.document.findMany({
    where: { verified: false },
    include: { user: { select: { name: true, email: true, role: true } } },
    orderBy: { uploadedAt: "asc" },
    take: 100,
  });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("verificationQueue")}</h1>
      {docs.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-slate-500">{t("allDocsVerified")}</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {docs.map((d) => (
            <Card key={d.id}>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">{d.filename}</div>
                  <div className="text-xs text-slate-500">{d.user.name} ({tRoles(d.user.role)}) · {tDoc(d.type)}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="amber">{tCommon("pending")}</Badge>
                  <a href={d.url} target="_blank" rel="noreferrer" className="text-blue-700 text-sm hover:underline">{tCommon("view")}</a>
                  <VerifyButtons id={d.id} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
