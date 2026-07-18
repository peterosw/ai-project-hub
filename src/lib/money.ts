const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "USD";

export function formatCents(cents: number): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: CURRENCY,
  }).format(cents / 100);
}

/** Parses a user-entered amount like "12.34" into integer cents. */
export function parseAmountToCents(raw: string): number | null {
  const cleaned = raw.replace(/[,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(parseFloat(cleaned) * 100);
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 1_000_000_000)
    return null;
  return cents;
}
