import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { xpToNextLevel } from "@/lib/xp";

export default async function StudentDashboard() {
  const session = await requireRole("STUDENT");
  const t = await getTranslations("Student");
  const tStatus = await getTranslations("Status");
  const tLevels = await getTranslations("Levels");
  const tCommon = await getTranslations("Common");

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      supportRequests: { orderBy: { createdAt: "desc" }, take: 1 },
      relations: {
        where: { status: "ACTIVE" },
        include: { guardian: { include: { user: true } } },
        take: 1,
      },
    },
  });
  if (!profile) return null;

  const xpData = xpToNextLevel(profile.xp);
  const latestReq = profile.supportRequests[0];
  const activeRel = profile.relations[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("dashboardTitle")}</h1>
        <p className="text-sm text-slate-500">{tCommon("welcome")}, {session.user.name}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500 font-medium">{t("level")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">{tLevels(String(xpData.current.level) as "1")}</div>
            <div className="mt-2"><Progress value={xpData.progress * 100} /></div>
            <div className="mt-1 text-xs text-slate-500">
              {profile.xp} {t("xp")}{xpData.next ? ` · +${xpData.remaining} → ${tLevels(String(xpData.next.level) as "1")}` : ""}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500 font-medium">{t("request")}</CardTitle>
          </CardHeader>
          <CardContent>
            {latestReq ? (
              <>
                <Badge variant="blue">{tStatus(latestReq.status)}</Badge>
                <p className="mt-3 text-sm text-slate-700 line-clamp-3">{latestReq.narrative}</p>
                <Button asChild variant="link" className="px-0 h-auto mt-2">
                  <Link href="/dashboard/student/request">{t("viewEditRequest")}</Link>
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm text-slate-500">{t("noRequest")}</p>
                <Button asChild className="mt-3" size="sm">
                  <Link href="/dashboard/student/request">{t("newRequest")}</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-500 font-medium">{t("activeGuardian")}</CardTitle>
          </CardHeader>
          <CardContent>
            {activeRel ? (
              <>
                <div className="font-medium text-slate-900">{activeRel.guardian.user.name}</div>
                <div className="text-xs text-slate-500">{activeRel.guardian.occupation}</div>
                <Button asChild variant="link" className="px-0 h-auto mt-2">
                  <Link href="/dashboard/student/relation">{t("viewRelation")}</Link>
                </Button>
              </>
            ) : (
              <p className="text-sm text-slate-500">{t("noGuardian")}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>{t("profileSection")}</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">{t("districtLabel")}</span><span>{profile.district || tCommon("dash")}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t("institutionLabel")}</span><span>{profile.institution || tCommon("dash")}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t("subjectLabel")}</span><span>{profile.subject || tCommon("dash")}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t("profileCompleteLabel")}</span><span>{profile.profileComplete ? tCommon("yes") : tCommon("no")}</span></div>
            <Button asChild variant="outline" size="sm" className="mt-3">
              <Link href="/dashboard/student/profile">{t("editProfile")}</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>{t("documentsSection")}</CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-500">
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/student/documents">{t("manageDocuments")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
