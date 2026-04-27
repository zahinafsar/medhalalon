import { prisma } from "@/lib/db";
import { XP_VALUES, levelFromXp } from "@/lib/xp";
import type { XPKind } from "@prisma/client";

export async function awardXp(userId: string, kind: XPKind) {
  const value = XP_VALUES[kind];
  const student = await prisma.studentProfile.findUnique({ where: { userId } });
  if (!student) return;

  const newXp = student.xp + value;
  const newLevel = levelFromXp(newXp).level;
  const leveledUp = newLevel > student.level;

  await prisma.$transaction([
    prisma.xPEvent.create({ data: { userId, kind, value } }),
    prisma.studentProfile.update({
      where: { id: student.id },
      data: { xp: newXp, level: newLevel },
    }),
  ]);

  if (leveledUp) {
    await prisma.notification.create({
      data: {
        userId,
        type: "LEVEL_UP",
        payload: { level: newLevel, name: levelFromXp(newXp).name },
      },
    });
  }
}
