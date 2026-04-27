import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canMessage } from "@/lib/messaging";

const schema = z.object({
  toUserId: z.string().min(1),
  body: z.string().min(1).max(5000),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const allowed = await canMessage(session.user.id, parsed.data.toUserId);
  if (!allowed) return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  await prisma.message.create({
    data: { fromUserId: session.user.id, toUserId: parsed.data.toUserId, body: parsed.data.body },
  });
  await prisma.notification.create({
    data: {
      userId: parsed.data.toUserId,
      type: "NEW_MESSAGE",
      payload: { fromUserId: session.user.id, fromName: session.user.name },
    },
  });
  return NextResponse.json({ ok: true });
}
