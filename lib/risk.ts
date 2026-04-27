import { prisma } from "@/lib/db";
import type { RiskLevel } from "@prisma/client";

const DAYS = (n: number) => n * 24 * 60 * 60 * 1000;

export async function scanRisk() {
  const now = Date.now();
  const candidates = new Map<string, { level: RiskLevel; reason: string }>();

  const stale = await prisma.supportRequest.findMany({
    where: {
      status: { in: ["SUBMITTED", "UNDER_REVIEW"] },
      createdAt: { lt: new Date(now - DAYS(7)) },
    },
    select: { studentId: true, createdAt: true },
  });
  for (const r of stale) {
    candidates.set(r.studentId, { level: "MEDIUM", reason: `Request stalled for ${Math.floor((now - r.createdAt.getTime()) / DAYS(1))} days` });
  }

  const inactiveStudents = await prisma.studentProfile.findMany({
    where: {
      relations: { some: { status: "ACTIVE" } },
      user: { sentMessages: { none: { createdAt: { gt: new Date(now - DAYS(14)) } } } },
    },
    select: { id: true },
  });
  for (const s of inactiveStudents) {
    if (!candidates.has(s.id)) {
      candidates.set(s.id, { level: "LOW", reason: "No messages from student in 14+ days" });
    }
  }

  const noProgress = await prisma.guardianRelation.findMany({
    where: {
      status: "ACTIVE",
      startedAt: { lt: new Date(now - DAYS(30)) },
      mentorshipActive: false,
      housingActive: false,
      careerCounselingActive: false,
      advocacyStatus: "NONE",
      trainingStatus: "NONE",
      jobPlacementStatus: "NONE",
    },
    select: { studentId: true, startedAt: true },
  });
  for (const r of noProgress) {
    candidates.set(r.studentId, { level: "HIGH", reason: "Active relation 30+ days but zero support flags set" });
  }

  let created = 0;
  for (const [studentId, info] of candidates) {
    const existing = await prisma.riskAlert.findFirst({
      where: { studentId, resolved: false, reason: info.reason },
    });
    if (existing) continue;
    await prisma.riskAlert.create({ data: { studentId, level: info.level, reason: info.reason } });
    const student = await prisma.studentProfile.findUnique({ where: { id: studentId }, select: { userId: true } });
    if (student) {
      await prisma.notification.create({
        data: { userId: student.userId, type: "RISK_ALERT", payload: { reason: info.reason, level: info.level } },
      });
    }
    created++;
  }
  return { created };
}
