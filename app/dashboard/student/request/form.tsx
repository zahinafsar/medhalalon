"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Sup = "MENTORSHIP" | "ADVOCACY" | "TRAINING" | "HOUSING" | "CAREER" | "JOB_PLACEMENT";
type Urg = "LOW" | "MEDIUM" | "HIGH";

const SUPPORTS: Sup[] = ["MENTORSHIP", "ADVOCACY", "TRAINING", "HOUSING", "CAREER", "JOB_PLACEMENT"];

export function RequestForm({
  initial,
  history,
}: {
  initial: { neededSupport: Sup[]; narrative: string; urgency: Urg };
  history: { id: string; status: string; createdAt: string; urgency: string }[];
}) {
  const t = useTranslations("Student");
  const tToast = useTranslations("Toast");
  const tSup = useTranslations("SupportType");
  const tUrg = useTranslations("Urgency");
  const tStatus = useTranslations("Status");
  const router = useRouter();
  const [needed, setNeeded] = useState<Sup[]>(initial.neededSupport);
  const [narrative, setNarrative] = useState(initial.narrative);
  const [urgency, setUrgency] = useState<Urg>(initial.urgency);
  const [loading, setLoading] = useState(false);

  function toggle(id: Sup) {
    setNeeded((arr) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (needed.length === 0) {
      toast.error(tToast("pickAtLeastOne"));
      return;
    }
    if (narrative.trim().length < 20) {
      toast.error(tToast("narrativeTooShort"));
      return;
    }
    setLoading(true);
    const res = await fetch("/api/student/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ neededSupport: needed, narrative, urgency }),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error(tToast("submitFailed"));
      return;
    }
    toast.success(tToast("requestSubmitted"));
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label>{t("neededSupport")}</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {SUPPORTS.map((s) => {
                  const checked = needed.includes(s);
                  return (
                    <label
                      key={s}
                      className={`flex items-start gap-3 rounded-md border p-3 cursor-pointer transition ${
                        checked ? "border-blue-600 bg-blue-50" : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <Checkbox checked={checked} onCheckedChange={() => toggle(s)} className="mt-0.5" />
                      <div>
                        <div className="text-sm font-medium text-slate-900">{tSup(s)}</div>
                        <div className="text-xs text-slate-500">{tSup(`${s}_DESC` as "MENTORSHIP_DESC")}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>{t("urgency")}</Label>
              <Select value={urgency} onValueChange={(v) => setUrgency(v as Urg)}>
                <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">{tUrg("LOW")}</SelectItem>
                  <SelectItem value="MEDIUM">{tUrg("MEDIUM")}</SelectItem>
                  <SelectItem value="HIGH">{tUrg("HIGH")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="narrative">{t("narrative")}</Label>
              <Textarea id="narrative" rows={6} value={narrative} onChange={(e) => setNarrative(e.target.value)} placeholder={t("narrativePlaceholder")} />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={loading}>{t("submitRequest")}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {history.length > 0 && (
        <Card>
          <CardContent className="p-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-700">{t("requestHistory")}</h3>
            <ul className="space-y-2">
              {history.map((h) => (
                <li key={h.id} className="flex justify-between text-sm">
                  <span className="text-slate-500">{new Date(h.createdAt).toLocaleDateString()}</span>
                  <Badge variant="blue">{tStatus(h.status as "SUBMITTED")}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
