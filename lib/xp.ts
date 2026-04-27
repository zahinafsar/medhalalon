import type { XPKind } from "@prisma/client";

export const XP_VALUES: Record<XPKind, number> = {
  PROFILE_COMPLETE: 100,
  DOCUMENT_UPLOAD: 50,
  REQUEST_SUBMITTED: 75,
  RELATION_ACTIVE: 100,
  TRAINING_COMPLETE: 150,
  JOB_PLACED: 300,
};

export const LEVELS = [
  { level: 1, name: "Rising Scholar", min: 0 },
  { level: 2, name: "Skilled Beginner", min: 200 },
  { level: 3, name: "Emerging Leader", min: 500 },
  { level: 4, name: "Future Guardian", min: 1000 },
];

export function levelFromXp(xp: number) {
  let current = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.min) current = l;
  return current;
}

export function xpToNextLevel(xp: number) {
  const current = levelFromXp(xp);
  const next = LEVELS.find((l) => l.level === current.level + 1);
  if (!next) return { current, next: null, progress: 1, remaining: 0 };
  const span = next.min - current.min;
  const into = xp - current.min;
  return { current, next, progress: Math.min(1, into / span), remaining: next.min - xp };
}
