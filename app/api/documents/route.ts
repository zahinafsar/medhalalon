import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { awardXp } from "@/lib/xp-server";

const schema = z.object({
  type: z.enum(["NID", "TRANSCRIPT", "INCOME_CERT", "RECOMMENDATION", "OTHER"]),
  url: z.string().min(1),
  filename: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  await prisma.document.create({
    data: {
      userId: session.user.id,
      type: parsed.data.type,
      url: parsed.data.url,
      filename: parsed.data.filename,
    },
  });

  if (session.user.role === "STUDENT") {
    await awardXp(session.user.id, "DOCUMENT_UPLOAD");
  }

  return NextResponse.json({ ok: true });
}
