import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { RequestForm } from "./form";

export default async function StudentRequestPage() {
  const session = await requireRole("STUDENT");
  const t = await getTranslations("Student");
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    include: { supportRequests: { orderBy: { createdAt: "desc" } } },
  });
  if (!profile) return null;
  const open = profile.supportRequests.find((r) => ["DRAFT", "SUBMITTED", "UNDER_REVIEW"].includes(r.status));
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("requestPageTitle")}</h1>
        <p className="text-sm text-slate-500">{t("requestPageSubtitle")}</p>
      </div>
      <RequestForm
        initial={{
          neededSupport: open?.neededSupport ?? [],
          narrative: open?.narrative ?? "",
          urgency: open?.urgency ?? "MEDIUM",
        }}
        history={profile.supportRequests.map((r) => ({
          id: r.id,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
          urgency: r.urgency,
        }))}
      />
    </div>
  );
}
