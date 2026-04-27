"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Msg = { id: string; body: string; fromMe: boolean; createdAt: string };

export function MessagesClient({ withUserId }: { withUserId: string }) {
  const t = useTranslations("Messages");
  const tToast = useTranslations("Toast");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/messages/${withUserId}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as { messages: Msg[] };
    setMessages(data.messages);
  }, [withUserId]);

  useEffect(() => {
    let cancelled = false;
    const tick = () => {
      if (!cancelled) void load();
    };
    tick();
    const id = setInterval(tick, 8000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [load]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    setLoading(true);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toUserId: withUserId, body: draft.trim() }),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error(tToast("sendFailed"));
      return;
    }
    setDraft("");
    load();
  }

  return (
    <div className="flex flex-col h-full">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <div className="text-sm text-slate-500">{t("noMessagesYet")}</div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={cn("max-w-[70%] rounded-2xl px-3 py-2 text-sm", m.fromMe ? "ml-auto bg-blue-600 text-white" : "mr-auto bg-slate-100 text-slate-800")}
            >
              {m.body}
              <div className={cn("mt-1 text-[10px]", m.fromMe ? "text-blue-100" : "text-slate-400")}>
                {new Date(m.createdAt).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>
      <form onSubmit={send} className="border-t border-slate-200 p-3 flex gap-2">
        <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("writePlaceholder")} />
        <Button type="submit" disabled={loading || !draft.trim()}>{t("send")}</Button>
      </form>
    </div>
  );
}
