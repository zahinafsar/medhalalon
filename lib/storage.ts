import path from "node:path";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

const ROOT = path.join(process.cwd(), "public", "uploads");

export async function saveUpload(userId: string, file: File): Promise<{ url: string; filename: string }> {
  const ext = path.extname(file.name) || "";
  const random = randomBytes(8).toString("hex");
  const safeBase = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 60);
  const filename = `${random}-${safeBase}${ext && !safeBase.endsWith(ext) ? "" : ""}`;
  const dir = path.join(ROOT, userId);
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);
  return { url: `/uploads/${userId}/${filename}`, filename: file.name };
}
