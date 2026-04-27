"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type FinancialTier = "CRITICAL" | "LOW" | "LOWER_MIDDLE" | "MIDDLE";

type Initial = {
  dob: string;
  gender: string;
  district: string;
  institution: string;
  year: string;
  subject: string;
  financialTier: FinancialTier;
  story: string;
  skills: string[];
};

export function StudentProfileForm({ initial }: { initial: Initial }) {
  const t = useTranslations("Student");
  const tCommon = useTranslations("Common");
  const tToast = useTranslations("Toast");
  const tTier = useTranslations("FinancialTier");
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [skillsInput, setSkillsInput] = useState(initial.skills.join(", "));
  const [loading, setLoading] = useState(false);

  function update<K extends keyof Initial>(key: K, value: Initial[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const skills = skillsInput.split(",").map((s) => s.trim()).filter(Boolean);
    const res = await fetch("/api/student/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, dob: data.dob || null, skills }),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error(tToast("couldNotSave"));
      return;
    }
    toast.success(tToast("profileSaved"));
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="dob">{t("dob")}</Label>
              <Input id="dob" type="date" value={data.dob} onChange={(e) => update("dob", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gender">{t("gender")}</Label>
              <Input id="gender" value={data.gender} onChange={(e) => update("gender", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="district">{t("districtLabel")}</Label>
              <Input id="district" value={data.district} onChange={(e) => update("district", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="institution">{t("institutionLabel")}</Label>
              <Input id="institution" value={data.institution} onChange={(e) => update("institution", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="year">{t("year")}</Label>
              <Input id="year" value={data.year} onChange={(e) => update("year", e.target.value)} placeholder={t("yearPlaceholder")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="subject">{t("subjectLabel")}</Label>
              <Input id="subject" value={data.subject} onChange={(e) => update("subject", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>{t("financialTier")}</Label>
              <Select value={data.financialTier} onValueChange={(v) => update("financialTier", v as FinancialTier)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="CRITICAL">{tTier("CRITICAL")}</SelectItem>
                  <SelectItem value="LOW">{tTier("LOW")}</SelectItem>
                  <SelectItem value="LOWER_MIDDLE">{tTier("LOWER_MIDDLE")}</SelectItem>
                  <SelectItem value="MIDDLE">{tTier("MIDDLE")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="skills">{t("skillsLabel")}</Label>
              <Input id="skills" value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="story">{t("yourStory")}</Label>
              <Textarea id="story" rows={5} value={data.story} onChange={(e) => update("story", e.target.value)} placeholder={t("storyPlaceholder")} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={loading}>{tCommon("save")}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
