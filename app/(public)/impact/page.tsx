import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";

export default async function ImpactPage() {
  const t = await getTranslations("Impact");
  const [students, guardians, activeRelations] = await Promise.all([
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { role: "GUARDIAN" } }),
    prisma.guardianRelation.count({ where: { status: "ACTIVE" } }),
  ]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-bold text-slate-900">{t("title")}</h1>
      <p className="mt-4 text-slate-600">{t("body")}</p>
      <div className="mt-10 grid grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-6 text-center">
          <div className="text-3xl font-bold text-blue-700">{students}</div>
          <div className="mt-1 text-sm text-slate-500">{t("studentsLabel")}</div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-6 text-center">
          <div className="text-3xl font-bold text-blue-700">{guardians}</div>
          <div className="mt-1 text-sm text-slate-500">{t("guardiansLabel")}</div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-6 text-center">
          <div className="text-3xl font-bold text-blue-700">{activeRelations}</div>
          <div className="mt-1 text-sm text-slate-500">{t("activeRelationsLabel")}</div>
        </div>
      </div>
    </div>
  );
}
