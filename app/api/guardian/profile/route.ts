import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const schema = z.object({
  occupation: z.string().max(200).optional().nullable(),
  organization: z.string().max(200).optional().nullable(),
  district: z.string().max(100).optional().nullable(),
  capacityNote: z.string().max(2000).optional().nullable(),
  anonymity: z.boolean().optional(),
});

export async function PUT(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "GUARDIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const data = parsed.data;
  const complete = Boolean(data.occupation && data.district && data.capacityNote);
  await prisma.guardianProfile.upsert({
    where: { userId: session.user.id },
    update: {
      occupation: data.occupation ?? null,
      organization: data.organization ?? null,
      district: data.district ?? null,
      capacityNote: data.capacityNote ?? null,
      anonymity: data.anonymity ?? false,
      profileComplete: complete,
    },
    create: {
      userId: session.user.id,
      occupation: data.occupation ?? null,
      organization: data.organization ?? null,
      district: data.district ?? null,
      capacityNote: data.capacityNote ?? null,
      anonymity: data.anonymity ?? false,
      profileComplete: complete,
    },
  });
  return NextResponse.json({ ok: true });
}
