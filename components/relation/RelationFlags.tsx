"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type AdvocacyStatus = "NONE" | "IN_PROGRESS" | "RESOLVED";
type TrainingStatus = "NONE" | "ENROLLED" | "COMPLETED";
type JobPlacementStatus = "NONE" | "SEEKING" | "PLACED";

type State = {
  mentorshipActive: boolean;
  advocacyStatus: AdvocacyStatus;
  trainingStatus: TrainingStatus;
  housingActive: boolean;
  careerCounselingActive: boolean;
  jobPlacementStatus: JobPlacementStatus;
  notes: string;
};

export function RelationFlags({ relationId, initial }: { relationId: string; initial: State }) {
  const tFlags = useTranslations("Flags");
  const tToast = useTranslations("Toast");
  const router = useRouter();
  const [s, setS] = useState<State>(initial);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof State>(k: K, v: State[K]) {
    setS((p) => ({ ...p, [k]: v }));
  }

  async function save() {
    setLoading(true);
    const res = await fetch(`/api/relation/${relationId}/flags`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(s),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error(tToast("saveFailed"));
      return;
    }
    toast.success(tToast("flagsUpdated"));
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        <Toggle label={tFlags("mentorshipActive")} checked={s.mentorshipActive} onChange={(v) => update("mentorshipActive", v)} />
        <Toggle label={tFlags("housingFood")} checked={s.housingActive} onChange={(v) => update("housingActive", v)} />
        <Toggle label={tFlags("careerCounseling")} checked={s.careerCounselingActive} onChange={(v) => update("careerCounselingActive", v)} />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-1.5">
          <Label>{tFlags("advocacy")}</Label>
          <Select value={s.advocacyStatus} onValueChange={(v) => update("advocacyStatus", v as AdvocacyStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">{tFlags("advNone")}</SelectItem>
              <SelectItem value="IN_PROGRESS">{tFlags("advInProgress")}</SelectItem>
              <SelectItem value="RESOLVED">{tFlags("advResolved")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>{tFlags("training")}</Label>
          <Select value={s.trainingStatus} onValueChange={(v) => update("trainingStatus", v as TrainingStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">{tFlags("trainNone")}</SelectItem>
              <SelectItem value="ENROLLED">{tFlags("trainEnrolled")}</SelectItem>
              <SelectItem value="COMPLETED">{tFlags("trainCompleted")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>{tFlags("jobPlacement")}</Label>
          <Select value={s.jobPlacementStatus} onValueChange={(v) => update("jobPlacementStatus", v as JobPlacementStatus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">{tFlags("jobNone")}</SelectItem>
              <SelectItem value="SEEKING">{tFlags("jobSeeking")}</SelectItem>
              <SelectItem value="PLACED">{tFlags("jobPlaced")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="notes">{tFlags("privateNotes")}</Label>
        <Textarea id="notes" rows={4} value={s.notes} onChange={(e) => update("notes", e.target.value)} />
      </div>
      <div className="flex justify-end">
        <Button onClick={save} disabled={loading}>{tFlags("saveFlags")}</Button>
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={`flex items-center gap-3 rounded-md border p-3 cursor-pointer ${checked ? "border-blue-600 bg-blue-50" : "border-slate-200"}`}>
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(Boolean(v))} />
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}
