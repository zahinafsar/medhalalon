import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth-utils";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MarkAllRead } from "./mark-all-read";

export default async function NotificationsPage() {
  const session = await requireSession();
  const t = await getTranslations("Notifications");
  const tCommon = await getTranslations("Common");
  const items = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">{t("title")}</h1>
        <MarkAllRead />
      </div>
      {items.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-slate-500">{tCommon("dash")}</CardContent></Card>
      ) : (
        <div className="grid gap-2">
          {items.map((n) => (
            <Card key={n.id} className={n.readAt ? "" : "border-blue-200"}>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-slate-900">{t(n.type as "NEW_MESSAGE")}</div>
                  <div className="text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</div>
                </div>
                {!n.readAt && <Badge variant="blue">{tCommon("new")}</Badge>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
