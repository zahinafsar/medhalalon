"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

type Student = { id: string; name: string; district: string; subject: string; need: string[] };
type Guardian = { id: string; name: string; district: string; occupation: string; activeCount: number };

type Props =
  | { mode: "approve"; relationId: string }
  | { mode: "manual"; students: Student[]; guardians: Guardian[] };

export function MatchingClient(props: Props) {
  const t = useTranslations("Admin");
  const tToast = useTranslations("Toast");
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (props.mode === "approve") {
    return (
      <div className="flex gap-2">
        <Button
          size="sm"
          disabled={loading}
          onClick={async () => {
            setLoading(true);
            const res = await fetch("/api/admin/matching", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ relationId: props.relationId, status: "ACTIVE" }),
            });
            setLoading(false);
            if (!res.ok) {
              toast.error(tToast("failed"));
              return;
            }
            toast.success(tToast("activated"));
            router.refresh();
          }}
        >
          {t("approve")}
        </Button>
        <Button
          size="sm"
          variant="destructive"
          disabled={loading}
          onClick={async () => {
            setLoading(true);
            const res = await fetch("/api/admin/matching", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ relationId: props.relationId, status: "ENDED" }),
            });
            setLoading(false);
            if (!res.ok) {
              toast.error(tToast("failed"));
              return;
            }
            toast.success(tToast("rejectedDone"));
            router.refresh();
          }}
        >
          {t("reject")}
        </Button>
      </div>
    );
  }

  return <ManualMatch students={props.students} guardians={props.guardians} />;
}

function ManualMatch({ students, guardians }: { students: Student[]; guardians: Guardian[] }) {
  const t = useTranslations("Admin");
  const tToast = useTranslations("Toast");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [guardianId, setGuardianId] = useState(guardians[0]?.id ?? "");
  const [loading, setLoading] = useState(false);

  async function go() {
    if (!studentId || !guardianId) return;
    setLoading(true);
    const res = await fetch("/api/admin/matching", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentProfileId: studentId, guardianProfileId: guardianId }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? tToast("failed"));
      return;
    }
    toast.success(tToast("matchCreated"));
    router.refresh();
  }

  if (students.length === 0 || guardians.length === 0) {
    return <Card><CardContent className="p-4 text-sm text-slate-500">{t("noStudentsOrGuardians")}</CardContent></Card>;
  }

  return (
    <Card>
      <CardContent className="p-5 grid gap-4 md:grid-cols-[1fr_1fr_auto] items-end">
        <div className="space-y-1.5">
          <Label>{t("studentLabel")}</Label>
          <Select value={studentId} onValueChange={setStudentId}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {students.map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.name} · {s.district || tCommon("dash")} · {s.subject || tCommon("dash")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>{t("guardianLabel")}</Label>
          <Select value={guardianId} onValueChange={setGuardianId}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {guardians.map((g) => (
                <SelectItem key={g.id} value={g.id}>{g.name} · {g.district || tCommon("dash")} · {t("supporting")} {g.activeCount}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={go} disabled={loading}>{t("createMatch")}</Button>
      </CardContent>
    </Card>
  );
}
