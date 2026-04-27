"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function OfferButton({ studentProfileId }: { studentProfileId: string }) {
  const t = useTranslations("Guardian");
  const tToast = useTranslations("Toast");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function go() {
    setLoading(true);
    const res = await fetch("/api/guardian/relations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentProfileId }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? tToast("failed"));
      return;
    }
    toast.success(tToast("offerSent"));
    router.refresh();
  }
  return <Button size="sm" onClick={go} disabled={loading}>{t("offerSupport")}</Button>;
}
