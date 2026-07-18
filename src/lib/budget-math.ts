import type { PeriodType } from "@/generated/prisma/enums";

// Average period lengths in days (a month is 365.25 / 12 days), used to
// extrapolate a target set for one period onto the others.
export const PERIOD_DAYS: Record<PeriodType, number> = {
  DAILY: 1,
  WEEKLY: 7,
  MONTHLY: 365.25 / 12,
  YEARLY: 365.25,
};

// When no explicit target exists for a period, borrow from the closest-set
// period first so the estimate stays as faithful as possible.
const FALLBACK_ORDER: Record<PeriodType, PeriodType[]> = {
  DAILY: ["WEEKLY", "MONTHLY", "YEARLY"],
  WEEKLY: ["MONTHLY", "DAILY", "YEARLY"],
  MONTHLY: ["WEEKLY", "YEARLY", "DAILY"],
  YEARLY: ["MONTHLY", "WEEKLY", "DAILY"],
};

export type ResolvedTarget = {
  amountCents: number;
  /** Period the amount was set for; differs from the requested one when extrapolated. */
  source: PeriodType;
  extrapolated: boolean;
};

/**
 * Resolves the budget target for a period. An explicit target for that period
 * wins; otherwise the amount is extrapolated pro-rata from a target set for
 * another period (e.g. a weekly target × 52 ÷ 12 gives the monthly estimate).
 */
export function resolveTarget(
  period: PeriodType,
  targets: { periodType: PeriodType; amountCents: number }[]
): ResolvedTarget | null {
  const exact = targets.find((t) => t.periodType === period);
  if (exact) {
    return { amountCents: exact.amountCents, source: period, extrapolated: false };
  }
  for (const source of FALLBACK_ORDER[period]) {
    const found = targets.find((t) => t.periodType === source);
    if (found) {
      return {
        amountCents: Math.round(
          found.amountCents * (PERIOD_DAYS[period] / PERIOD_DAYS[source])
        ),
        source,
        extrapolated: true,
      };
    }
  }
  return null;
}
