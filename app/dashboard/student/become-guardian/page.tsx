import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransitionButton } from "./button";

export default async function BecomeGuardianPage() {
  const session = await requireRole("STUDENT");
  const t = await getTranslations("Student");
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    include: { relations: true },
  });
  if (!profile) return null;
  const eligible = profile.relations.some((r) => r.jobPlacementStatus === "PLACED");
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("becomeGuardianTitle")}</h1>
      <Card>
        <CardHeader>
          <CardTitle>{t("payItForward")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-600">{t("becomeGuardianBody")}</p>
          {eligible ? (
            <>
              <p className="text-sm text-emerald-700 font-medium">{t("transitionEligible")}</p>
              <TransitionButton />
            </>
          ) : (
            <p className="text-sm text-slate-500">{t("transitionNotEligible")}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
