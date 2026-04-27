import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST() {
  const session = await auth();
  if (!session?.user || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    include: { relations: true },
  });
  if (!profile) return NextResponse.json({ error: "No profile" }, { status: 400 });

  const eligible = profile.relations.some((r) => r.jobPlacementStatus === "PLACED");
  if (!eligible) return NextResponse.json({ error: "Not eligible" }, { status: 403 });

  await prisma.$transaction([
    prisma.user.update({ where: { id: session.user.id }, data: { role: "GUARDIAN" } }),
    prisma.studentProfile.update({ where: { userId: session.user.id }, data: { isAlumni: true } }),
    prisma.guardianProfile.upsert({
      where: { userId: session.user.id },
      update: { isAlumni: true },
      create: { userId: session.user.id, isAlumni: true },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
