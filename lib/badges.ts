export const BADGES = {
  VERIFIED_STUDENT: { id: "VERIFIED_STUDENT", label: "Verified Student" },
  TRAINING_COMPLETER: { id: "TRAINING_COMPLETER", label: "Training Completer" },
  JOB_PLACED: { id: "JOB_PLACED", label: "Job Placed" },
  ALUMNI: { id: "ALUMNI", label: "Alumni Guardian" },
} as const;

export type BadgeId = keyof typeof BADGES;
