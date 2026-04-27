import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canMessage } from "@/lib/messaging";

export async function GET(_req: Request, { params }: { params: Promise<{ userId: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { userId } = await params;

  const allowed = await canMessage(session.user.id, userId);
  if (!allowed) return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { fromUserId: session.user.id, toUserId: userId },
        { fromUserId: userId, toUserId: session.user.id },
      ],
    },
    orderBy: { createdAt: "asc" },
    take: 200,
  });

  await prisma.message.updateMany({
    where: { fromUserId: userId, toUserId: session.user.id, readAt: null },
    data: { readAt: new Date() },
  });

  return NextResponse.json({
    messages: messages.map((m) => ({
      id: m.id,
      body: m.body,
      fromMe: m.fromUserId === session.user.id,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}
