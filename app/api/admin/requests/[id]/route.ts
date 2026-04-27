import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const schema = z.object({
  status: z.enum(["UNDER_REVIEW", "APPROVED", "REJECTED", "CLOSED"]),
  adminNote: z.string().max(2000).optional().nullable(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const request = await prisma.supportRequest.findUnique({
    where: { id },
    include: { student: true },
  });
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.supportRequest.update({
    where: { id },
    data: {
      status: parsed.data.status,
      adminNote: parsed.data.adminNote ?? null,
      reviewedBy: session.user.id,
      reviewedAt: new Date(),
    },
  });

  await prisma.notification.create({
    data: {
      userId: request.student.userId,
      type: "REQUEST_STATUS",
      payload: { requestId: id, status: parsed.data.status, note: parsed.data.adminNote },
    },
  });

  return NextResponse.json({ ok: true });
}
