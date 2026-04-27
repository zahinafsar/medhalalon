import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { awardXp } from "@/lib/xp-server";

const schema = z.object({
  mentorshipActive: z.boolean().optional(),
  advocacyStatus: z.enum(["NONE", "IN_PROGRESS", "RESOLVED"]).optional(),
  trainingStatus: z.enum(["NONE", "ENROLLED", "COMPLETED"]).optional(),
  housingActive: z.boolean().optional(),
  careerCounselingActive: z.boolean().optional(),
  jobPlacementStatus: z.enum(["NONE", "SEEKING", "PLACED"]).optional(),
  notes: z.string().max(5000).optional().nullable(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const relation = await prisma.guardianRelation.findUnique({
    where: { id },
    include: { guardian: true, student: true },
  });
  if (!relation) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (session.user.role !== "ADMIN" && relation.guardian.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (relation.status !== "ACTIVE" && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Relation not active" }, { status: 400 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const updated = await prisma.guardianRelation.update({
    where: { id },
    data: parsed.data,
  });

  await prisma.notification.create({
    data: {
      userId: relation.student.userId,
      type: "FLAG_CHANGE",
      payload: { relationId: relation.id, by: session.user.name },
    },
  });

  if (parsed.data.trainingStatus === "COMPLETED" && relation.trainingStatus !== "COMPLETED") {
    await awardXp(relation.student.userId, "TRAINING_COMPLETE");
  }
  if (parsed.data.jobPlacementStatus === "PLACED" && relation.jobPlacementStatus !== "PLACED") {
    await awardXp(relation.student.userId, "JOB_PLACED");
  }

  return NextResponse.json({ ok: true, relation: { id: updated.id } });
}
