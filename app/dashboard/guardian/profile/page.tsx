import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { GuardianProfileForm } from "./form";

export default async function GuardianProfilePage() {
  const session = await requireRole("GUARDIAN");
  const t = await getTranslations("Guardian");
  const profile = await prisma.guardianProfile.upsert({
    where: { userId: session.user.id },
    update: {},
    create: { userId: session.user.id },
  });
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("profilePageTitle")}</h1>
        <p className="text-sm text-slate-500">{t("profilePageSubtitle")}</p>
      </div>
      <GuardianProfileForm
        initial={{
          occupation: profile.occupation ?? "",
          organization: profile.organization ?? "",
          district: profile.district ?? "",
          capacityNote: profile.capacityNote ?? "",
          anonymity: profile.anonymity,
        }}
      />
    </div>
  );
}
