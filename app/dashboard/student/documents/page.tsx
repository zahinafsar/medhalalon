import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { DocumentsClient } from "./client";

export default async function StudentDocumentsPage() {
  const session = await requireRole("STUDENT");
  const t = await getTranslations("Student");
  const docs = await prisma.document.findMany({
    where: { userId: session.user.id },
    orderBy: { uploadedAt: "desc" },
  });
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("documentsPageTitle")}</h1>
        <p className="text-sm text-slate-500">{t("documentsPageSubtitle")}</p>
      </div>
      <DocumentsClient initialDocs={docs.map((d) => ({
        id: d.id,
        type: d.type,
        url: d.url,
        filename: d.filename,
        verified: d.verified,
        uploadedAt: d.uploadedAt.toISOString(),
      }))} />
    </div>
  );
}
