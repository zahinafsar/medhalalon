"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function ScanButton() {
  const t = useTranslations("Admin");
  const tToast = useTranslations("Toast");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function go() {
    setLoading(true);
    const res = await fetch("/api/admin/risk/scan", { method: "POST" });
    setLoading(false);
    if (!res.ok) {
      toast.error(tToast("scanFailed"));
      return;
    }
    const data = (await res.json()) as { created: number };
    toast.success(tToast("scanComplete", { count: data.created }));
    router.refresh();
  }
  return <Button size="sm" onClick={go} disabled={loading}>{t("runScan")}</Button>;
}
