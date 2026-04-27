"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function TransitionButton() {
  const t = useTranslations("Student");
  const tToast = useTranslations("Toast");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  async function go() {
    setLoading(true);
    const res = await fetch("/api/student/transition", { method: "POST" });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? tToast("couldNotTransition"));
      return;
    }
    toast.success(tToast("youAreGuardian"));
    router.push("/dashboard/guardian");
    router.refresh();
  }
  return <Button onClick={go} disabled={loading}>{t("transition")}</Button>;
}
