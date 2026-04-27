"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function VerifyButtons({ id }: { id: string }) {
  const t = useTranslations("Admin");
  const tToast = useTranslations("Toast");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function go(verified: boolean) {
    setLoading(true);
    const res = await fetch(`/api/admin/documents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verified }),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error(tToast("failed"));
      return;
    }
    toast.success(verified ? tToast("verifiedDone") : tToast("rejectedDone"));
    router.refresh();
  }
  return (
    <>
      <Button size="sm" onClick={() => go(true)} disabled={loading}>{t("verify")}</Button>
      <Button size="sm" variant="ghost" onClick={() => go(false)} disabled={loading}>{t("reject")}</Button>
    </>
  );
}
