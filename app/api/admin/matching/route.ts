import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { awardXp } from "@/lib/xp-server";

const createSchema = z.object({
  studentProfileId: z.string().min(1),
  guardianProfileId: z.string().min(1),
});

const updateSchema = z.object({
  relationId: z.string().min(1),
  status: z.enum(["ACTIVE", "PAUSED", "ENDED"]),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const student = await prisma.studentProfile.findUnique({ where: { id: parsed.data.studentProfileId } });
  const guardian = await prisma.guardianProfile.findUnique({ where: { id: parsed.data.guardianProfileId } });
  if (!student || !guardian) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const relation = await prisma.guardianRelation.upsert({
    where: { studentId_guardianId: { studentId: student.id, guardianId: guardian.id } },
    update: { status: "ACTIVE", startedAt: new Date() },
    create: { studentId: student.id, guardianId: guardian.id, status: "ACTIVE", startedAt: new Date() },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: student.userId,
        type: "RELATION_ACTIVE",
        payload: { relationId: relation.id, guardianId: guardian.id },
      },
      {
        userId: guardian.userId,
        type: "RELATION_ACTIVE",
        payload: { relationId: relation.id, studentId: student.id },
      },
    ],
  });

  await awardXp(student.userId, "RELATION_ACTIVE");

  return NextResponse.json({ ok: true, id: relation.id });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const relation = await prisma.guardianRelation.findUnique({
    where: { id: parsed.data.relationId },
    include: { student: true, guardian: true },
  });
  if (!relation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const wasActive = relation.status === "ACTIVE";
  const becomingActive = parsed.data.status === "ACTIVE" && !wasActive;

  await prisma.guardianRelation.update({
    where: { id: relation.id },
    data: {
      status: parsed.data.status,
      startedAt: becomingActive ? new Date() : relation.startedAt,
      endedAt: parsed.data.status === "ENDED" ? new Date() : null,
    },
  });

  if (becomingActive) {
    await prisma.notification.createMany({
      data: [
        { userId: relation.student.userId, type: "RELATION_ACTIVE", payload: { relationId: relation.id } },
        { userId: relation.guardian.userId, type: "RELATION_ACTIVE", payload: { relationId: relation.id } },
      ],
    });
    await awardXp(relation.student.userId, "RELATION_ACTIVE");
  }

  return NextResponse.json({ ok: true });
}
