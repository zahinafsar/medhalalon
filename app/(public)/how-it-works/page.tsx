import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";

export default function HowItWorksPage() {
  const t = useTranslations("HowItWorks");
  const studentSteps = t.raw("studentSteps") as string[];
  const guardianSteps = t.raw("guardianSteps") as string[];
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-bold text-slate-900">{t("title")}</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-blue-700">{t("studentTitle")}</h2>
            <ol className="mt-4 space-y-3 text-sm text-slate-700">
              {studentSteps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-blue-700">{t("guardianTitle")}</h2>
            <ol className="mt-4 space-y-3 text-sm text-slate-700">
              {guardianSteps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
