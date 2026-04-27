import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { levelFromXp } from "@/lib/xp";

export default async function LeaderboardPage() {
  await requireSession();
  const t = await getTranslations("Leaderboard");
  const tLevels = await getTranslations("Levels");
  const top = await prisma.studentProfile.findMany({
    where: { profileComplete: true },
    include: { user: true },
    orderBy: [{ xp: "desc" }, { updatedAt: "desc" }],
    take: 50,
  });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("title")}</h1>
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-left text-slate-600">
                <th className="px-4 py-2 font-medium w-12">{t("rank")}</th>
                <th className="px-4 py-2 font-medium">{t("student")}</th>
                <th className="px-4 py-2 font-medium">{t("level")}</th>
                <th className="px-4 py-2 font-medium">{t("xp")}</th>
                <th className="px-4 py-2 font-medium">{t("badges")}</th>
              </tr>
            </thead>
            <tbody>
              {top.map((s, i) => {
                const lvl = levelFromXp(s.xp);
                return (
                  <tr key={s.id} className="border-b border-slate-100">
                    <td className="px-4 py-2 text-slate-400">{i + 1}</td>
                    <td className="px-4 py-2 text-slate-900">{s.user.name}</td>
                    <td className="px-4 py-2"><Badge variant="blue">{tLevels(String(lvl.level) as "1")}</Badge></td>
                    <td className="px-4 py-2 text-slate-700">{s.xp}</td>
                    <td className="px-4 py-2"><div className="flex flex-wrap gap-1">{s.badges.map((b) => <Badge key={b} variant="green">{b}</Badge>)}</div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
