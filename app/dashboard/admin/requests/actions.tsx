"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Status = "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "CLOSED" | "DRAFT" | "MATCHED";

export function RequestActions({ id, currentStatus, adminNote }: { id: string; currentStatus: Status; adminNote: string }) {
  const t = useTranslations("Admin");
  const tStatus = useTranslations("Status");
  const tToast = useTranslations("Toast");
  const router = useRouter();
  const [note, setNote] = useState(adminNote);
  const [loading, setLoading] = useState(false);

  async function patch(status: "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "CLOSED") {
    setLoading(true);
    const res = await fetch(`/api/admin/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, adminNote: note }),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error(tToast("actionFailed"));
      return;
    }
    toast.success(tToast("markedStatus", { status: tStatus(status) }));
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <Textarea rows={2} placeholder={t("adminNoteOptional")} value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {currentStatus === "SUBMITTED" && (
          <Button size="sm" variant="outline" onClick={() => patch("UNDER_REVIEW")} disabled={loading}>{t("markUnderReview")}</Button>
        )}
        {currentStatus !== "APPROVED" && currentStatus !== "REJECTED" && currentStatus !== "CLOSED" && (
          <>
            <Button size="sm" onClick={() => patch("APPROVED")} disabled={loading}>{t("approve")}</Button>
            <Button size="sm" variant="destructive" onClick={() => patch("REJECTED")} disabled={loading}>{t("reject")}</Button>
          </>
        )}
        {(currentStatus === "APPROVED" || currentStatus === "REJECTED") && (
          <Button size="sm" variant="outline" onClick={() => patch("CLOSED")} disabled={loading}>{t("close")}</Button>
        )}
      </div>
    </div>
  );
}
