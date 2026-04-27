import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { awardXp } from "@/lib/xp-server";

const schema = z.object({
  dob: z.string().optional().nullable(),
  gender: z.string().optional().nullable(),
  district: z.string().optional().nullable(),
  institution: z.string().optional().nullable(),
  year: z.string().optional().nullable(),
  subject: z.string().optional().nullable(),
  financialTier: z.enum(["CRITICAL", "LOW", "LOWER_MIDDLE", "MIDDLE"]),
  story: z.string().max(5000).optional().nullable(),
  skills: z.array(z.string()).max(40).optional(),
});

function isComplete(p: z.infer<typeof schema>) {
  return Boolean(p.district && p.institution && p.subject && p.story);
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid", details: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const wasComplete = await prisma.studentProfile
    .findUnique({ where: { userId: session.user.id }, select: { profileComplete: true } })
    .then((s) => s?.profileComplete ?? false);

  const complete = isComplete(data);

  await prisma.studentProfile.update({
    where: { userId: session.user.id },
    data: {
      dob: data.dob ? new Date(data.dob) : null,
      gender: data.gender ?? null,
      district: data.district ?? null,
      institution: data.institution ?? null,
      year: data.year ?? null,
      subject: data.subject ?? null,
      financialTier: data.financialTier,
      story: data.story ?? null,
      skills: data.skills ?? [],
      profileComplete: complete,
    },
  });

  if (!wasComplete && complete) {
    await awardXp(session.user.id, "PROFILE_COMPLETE");
  }

  return NextResponse.json({ ok: true });
}
