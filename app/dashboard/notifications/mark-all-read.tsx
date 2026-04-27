"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function MarkAllRead() {
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        await fetch("/api/notifications", { method: "PATCH" });
        setLoading(false);
        router.refresh();
      }}
    >
      {tCommon("markAllRead")}
    </Button>
  );
}
