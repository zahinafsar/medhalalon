"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, FileText, ShieldCheck } from "lucide-react";

type DocType = "NID" | "TRANSCRIPT" | "INCOME_CERT" | "RECOMMENDATION" | "OTHER";
type Doc = { id: string; type: DocType; url: string; filename: string; verified: boolean; uploadedAt: string };

export function DocumentsClient({ initialDocs }: { initialDocs: Doc[] }) {
  const t = useTranslations("Student");
  const tCommon = useTranslations("Common");
  const tToast = useTranslations("Toast");
  const tDoc = useTranslations("DocumentType");
  const tEmpty = useTranslations("Empty");
  const router = useRouter();
  const [type, setType] = useState<DocType>("NID");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function onUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
    const upRes = await fetch("/api/upload", { method: "POST", body: fd });
    if (!upRes.ok) {
      toast.error(tToast("uploadFailed"));
      setLoading(false);
      return;
    }
    const { url, filename } = (await upRes.json()) as { url: string; filename: string };
    const docRes = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, url, filename }),
    });
    setLoading(false);
    if (!docRes.ok) {
      toast.error(tToast("saveFailed"));
      return;
    }
    toast.success(tToast("uploaded"));
    setFile(null);
    router.refresh();
  }

  async function onDelete(id: string) {
    const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error(tToast("deleteFailed"));
      return;
    }
    toast.success(tToast("deleted"));
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <form onSubmit={onUpload} className="grid gap-4 md:grid-cols-[1fr_2fr_auto] items-end">
            <div className="space-y-1.5">
              <Label>{t("docType")}</Label>
              <Select value={type} onValueChange={(v) => setType(v as DocType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(["NID", "TRANSCRIPT", "INCOME_CERT", "RECOMMENDATION", "OTHER"] as DocType[]).map((k) => (
                    <SelectItem key={k} value={k}>{tDoc(k)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="file">{t("docFile")} ({t("docFileNote")})</Label>
              <input
                id="file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-blue-700"
              />
            </div>
            <Button type="submit" disabled={!file || loading}>{tCommon("upload")}</Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {initialDocs.length === 0 ? (
          <Card><CardContent className="p-6 text-sm text-slate-500">{tEmpty("noDocuments")}</CardContent></Card>
        ) : (
          initialDocs.map((d) => (
            <Card key={d.id}>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="h-5 w-5 text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">{d.filename}</div>
                    <div className="text-xs text-slate-500">{tDoc(d.type)} · {new Date(d.uploadedAt).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {d.verified ? (
                    <Badge variant="green"><ShieldCheck className="h-3 w-3 mr-1 inline" />{tCommon("verified")}</Badge>
                  ) : (
                    <Badge variant="amber">{tCommon("pending")}</Badge>
                  )}
                  <a href={d.url} target="_blank" rel="noreferrer" className="text-blue-700 text-sm hover:underline">{tCommon("view")}</a>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(d.id)} aria-label={tCommon("delete")}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
