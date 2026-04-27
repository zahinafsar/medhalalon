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
import { Checkbox } from "@/components/ui/checkbox";

type Initial = {
  occupation: string;
  organization: string;
  district: string;
  capacityNote: string;
  anonymity: boolean;
};

export function GuardianProfileForm({ initial }: { initial: Initial }) {
  const t = useTranslations("Guardian");
  const tCommon = useTranslations("Common");
  const tToast = useTranslations("Toast");
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof Initial>(key: K, value: Initial[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/guardian/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error(tToast("saveFailed"));
      return;
    }
    toast.success(tToast("saved"));
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="occupation">{t("occupation")}</Label>
              <Input id="occupation" value={data.occupation} onChange={(e) => update("occupation", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="organization">{t("organization")}</Label>
              <Input id="organization" value={data.organization} onChange={(e) => update("organization", e.target.value)} />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="district">{t("district")}</Label>
              <Input id="district" value={data.district} onChange={(e) => update("district", e.target.value)} />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="capacityNote">{t("capacityNote")}</Label>
              <Textarea
                id="capacityNote"
                rows={5}
                value={data.capacityNote}
                onChange={(e) => update("capacityNote", e.target.value)}
                placeholder={t("capacityPlaceholder")}
              />
            </div>
            <label className="flex items-center gap-2 md:col-span-2">
              <Checkbox checked={data.anonymity} onCheckedChange={(v) => update("anonymity", Boolean(v))} />
              <span className="text-sm text-slate-700">{t("anonymityToggle")}</span>
            </label>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={loading}>{tCommon("save")}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
