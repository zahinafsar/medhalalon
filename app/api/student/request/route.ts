import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { awardXp } from "@/lib/xp-server";

const schema = z.object({
  neededSupport: z.array(z.enum(["MENTORSHIP", "ADVOCACY", "TRAINING", "HOUSING", "CAREER", "JOB_PLACEMENT"])).min(1),
  narrative: z.string().min(20).max(5000),
  urgency: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid", details: parsed.error.flatten() }, { status: 400 });

  const profile = await prisma.studentProfile.findUnique({ where: { userId: session.user.id } });
  if (!profile) return NextResponse.json({ error: "No profile" }, { status: 400 });

  const existing = await prisma.supportRequest.findFirst({
    where: { studentId: profile.id, status: { in: ["DRAFT", "SUBMITTED", "UNDER_REVIEW"] } },
  });

  if (existing) {
    await prisma.supportRequest.update({
      where: { id: existing.id },
      data: {
        neededSupport: parsed.data.neededSupport,
        narrative: parsed.data.narrative,
        urgency: parsed.data.urgency,
        status: "SUBMITTED",
      },
    });
    return NextResponse.json({ ok: true, id: existing.id });
  }

  const created = await prisma.supportRequest.create({
    data: {
      studentId: profile.id,
      neededSupport: parsed.data.neededSupport,
      narrative: parsed.data.narrative,
      urgency: parsed.data.urgency,
      status: "SUBMITTED",
    },
  });

  await awardXp(session.user.id, "REQUEST_SUBMITTED");
  return NextResponse.json({ ok: true, id: created.id });
}
