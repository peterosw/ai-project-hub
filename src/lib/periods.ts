export type Period = "daily" | "weekly" | "monthly" | "yearly";

export const PERIODS: Period[] = ["daily", "weekly", "monthly", "yearly"];

export function isPeriod(value: string | undefined): value is Period {
  return (PERIODS as string[]).includes(value ?? "");
}

/** Formats a Date as yyyy-mm-dd using its UTC parts. */
export function toYmd(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Today's date as a UTC-midnight Date. */
export function today(): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  );
}

/** Parses yyyy-mm-dd into a UTC-midnight Date, or null if invalid. */
export function parseYmd(raw: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const date = new Date(`${raw}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Inclusive [start, end] date range for the period containing `reference`. */
export function periodRange(period: Period, reference: Date = today()) {
  const y = reference.getUTCFullYear();
  const m = reference.getUTCMonth();
  const d = reference.getUTCDate();

  if (period === "daily") {
    const day = new Date(Date.UTC(y, m, d));
    return { start: day, end: day };
  }
  if (period === "weekly") {
    // Week starts on Monday.
    const dow = (reference.getUTCDay() + 6) % 7;
    const start = new Date(Date.UTC(y, m, d - dow));
    const end = new Date(Date.UTC(y, m, d - dow + 6));
    return { start, end };
  }
  if (period === "monthly") {
    const start = new Date(Date.UTC(y, m, 1));
    const end = new Date(Date.UTC(y, m + 1, 0));
    return { start, end };
  }
  const start = new Date(Date.UTC(y, 0, 1));
  const end = new Date(Date.UTC(y, 11, 31));
  return { start, end };
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatRange(period: Period, reference: Date = today()): string {
  const { start, end } = periodRange(period, reference);
  if (period === "daily") return formatDate(start);
  if (period === "weekly") return `${formatDate(start)} – ${formatDate(end)}`;
  if (period === "yearly") return String(start.getUTCFullYear());
  return start.toLocaleDateString("en", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
}
