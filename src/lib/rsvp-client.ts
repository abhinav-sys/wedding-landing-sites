import type { MealChoice } from "@/lib/schema";

export const mealChoiceLabels: Record<MealChoice, string> = {
  veg: "Veg",
  non_veg: "Non-veg",
  jain: "Jain",
};

export function isRsvpDeadlinePassed(
  deadlineIso: string | undefined,
  now = Date.now(),
): boolean {
  if (!deadlineIso) return false;
  const d = new Date(
    deadlineIso.includes("T") ? deadlineIso : `${deadlineIso}T23:59:59+05:30`,
  );
  return Number.isFinite(d.getTime()) && d.getTime() < now;
}
