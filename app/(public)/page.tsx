import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, BookOpen, Briefcase, Compass, Heart, Home, Megaphone } from "lucide-react";

const SUPPORT_ICONS = [Heart, Megaphone, BookOpen, Home, Compass, Briefcase];

export default function HomePage() {
  const t = useTranslations("Home");

  return (
    <div>
      <section className="bg-gradient-to-b from-blue-50 to-white">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center">
          <p className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
            MedhaLalon · Bangladesh
          </p>
          <h1 className="mt-6 text-4xl md:text-6xl font-bold tracking-tight text-slate-900">
            {t("heroTitle")}
          </h1>
          <p className="mt-6 mx-auto max-w-2xl text-lg text-slate-600">
            {t("heroSubtitle")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/auth/register?role=STUDENT">{t("ctaJoinStudent")}<ArrowRight className="ml-1 h-4 w-4"/></Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/auth/register?role=GUARDIAN">{t("ctaJoinGuardian")}</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="rounded-2xl bg-blue-600 text-white p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-semibold">{t("loopTitle")}</h2>
          <p className="mt-3 text-blue-100">{t("loopBody")}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20">
        <h2 className="text-2xl md:text-3xl font-semibold text-slate-900 text-center">{t("supportsTitle")}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => {
            const Icon = SUPPORT_ICONS[i - 1];
            return (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900">{t(`support${i}Title` as "support1Title")}</h3>
                  <p className="mt-2 text-sm text-slate-600">{t(`support${i}Body` as "support1Body")}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
