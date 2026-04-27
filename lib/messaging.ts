import { prisma } from "@/lib/db";

export async function canMessage(fromUserId: string, toUserId: string): Promise<boolean> {
  if (fromUserId === toUserId) return false;
  const [from, to] = await Promise.all([
    prisma.user.findUnique({
      where: { id: fromUserId },
      select: { role: true, studentProfile: { select: { id: true } }, guardianProfile: { select: { id: true } } },
    }),
    prisma.user.findUnique({
      where: { id: toUserId },
      select: { role: true, studentProfile: { select: { id: true } }, guardianProfile: { select: { id: true } } },
    }),
  ]);
  if (!from || !to) return false;
  if (from.role === "ADMIN" || to.role === "ADMIN") return true;

  const studentId = from.studentProfile?.id ?? to.studentProfile?.id;
  const guardianId = from.guardianProfile?.id ?? to.guardianProfile?.id;
  if (!studentId || !guardianId) return false;

  const relation = await prisma.guardianRelation.findUnique({
    where: { studentId_guardianId: { studentId, guardianId } },
  });
  return relation?.status === "ACTIVE";
}
