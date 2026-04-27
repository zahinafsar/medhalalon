import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const schema = z.object({ studentProfileId: z.string().min(1) });

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "GUARDIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const guardian = await prisma.guardianProfile.findUnique({ where: { userId: session.user.id } });
  if (!guardian) return NextResponse.json({ error: "No profile" }, { status: 400 });

  const student = await prisma.studentProfile.findUnique({
    where: { id: parsed.data.studentProfileId },
    include: { user: true },
  });
  if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

  const existing = await prisma.guardianRelation.findUnique({
    where: { studentId_guardianId: { studentId: student.id, guardianId: guardian.id } },
  });
  if (existing) return NextResponse.json({ error: "Relation already exists" }, { status: 409 });

  const relation = await prisma.guardianRelation.create({
    data: { studentId: student.id, guardianId: guardian.id, status: "PENDING" },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: student.userId,
        type: "RELATION_REQUEST",
        payload: { relationId: relation.id, guardianName: session.user.name },
      },
    ],
  });

  return NextResponse.json({ ok: true, id: relation.id });
}
