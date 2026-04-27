import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { StudentProfileForm } from "./form";

export default async function StudentProfilePage() {
  const session = await requireRole("STUDENT");
  const t = await getTranslations("Student");
  const profile = await prisma.studentProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return null;
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("profilePageTitle")}</h1>
        <p className="text-sm text-slate-500">{t("profilePageSubtitle")}</p>
      </div>
      <StudentProfileForm
        initial={{
          dob: profile.dob ? profile.dob.toISOString().slice(0, 10) : "",
          gender: profile.gender ?? "",
          district: profile.district ?? "",
          institution: profile.institution ?? "",
          year: profile.year ?? "",
          subject: profile.subject ?? "",
          financialTier: profile.financialTier,
          story: profile.story ?? "",
          skills: profile.skills,
        }}
      />
    </div>
  );
}
