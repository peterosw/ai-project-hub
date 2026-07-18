import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { formatCents } from "@/lib/money";
import {
  isPeriod,
  periodRange,
  formatRange,
  toYmd,
  type Period,
} from "@/lib/periods";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { resolveTarget } from "@/lib/budget-math";

const PERIOD_TO_TYPE = {
  daily: "DAILY",
  weekly: "WEEKLY",
  monthly: "MONTHLY",
  yearly: "YEARLY",
} as const;

const SOURCE_LABEL = {
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
  YEARLY: "yearly",
} as const;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const userId = await requireUserId();
  const params = await searchParams;
  const period: Period = isPeriod(params.period) ? params.period : "monthly";
  const { start, end } = periodRange(period);
  const periodType = PERIOD_TO_TYPE[period];

  const [targets, spentAgg, byCategory, categories, recent] =
    await Promise.all([
      // All periods, so a target set for one period can be extrapolated
      // onto the others.
      prisma.budgetTarget.findMany({
        where: { userId },
      }),
      prisma.expense.aggregate({
        where: { userId, date: { gte: start, lte: end } },
        _sum: { amountCents: true },
      }),
      prisma.expense.groupBy({
        by: ["categoryId"],
        where: { userId, date: { gte: start, lte: end } },
        _sum: { amountCents: true },
      }),
      prisma.category.findMany({ where: { userId } }),
      prisma.expense.findMany({
        where: { userId },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        take: 5,
        include: { category: true },
      }),
    ]);

  const overall = resolveTarget(
    periodType,
    targets.filter((t) => t.categoryId === null)
  );
  const spent = spentAgg._sum.amountCents ?? 0;
  const target = overall?.amountCents ?? 0;
  const remaining = target - spent;
  const pct = target > 0 ? Math.min(100, Math.round((spent / target) * 100)) : 0;
  const over = target > 0 && spent > target;

  const categoryName = new Map(categories.map((c) => [c.id, c]));
  const topCategories = byCategory
    .map((row) => ({
      category: row.categoryId ? categoryName.get(row.categoryId) : undefined,
      spent: row._sum.amountCents ?? 0,
      target: row.categoryId
        ? resolveTarget(
            periodType,
            targets.filter((t) => t.categoryId === row.categoryId)
          )
        : null,
    }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 6);

  return (
    <div className="flex flex-col gap-4">
      {/* Period selector */}
      <div className="mt-2 grid grid-cols-4 rounded-lg bg-secondary p-1 text-center text-sm font-medium">
        {(["daily", "weekly", "monthly", "yearly"] as const).map((p) => (
          <Link
            key={p}
            href={p === "monthly" ? "/" : `/?period=${p}`}
            className={cn(
              "rounded-md py-1.5 capitalize",
              p === period
                ? "bg-card shadow-xs text-foreground"
                : "text-muted-foreground"
            )}
          >
            {p}
          </Link>
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {formatRange(period)}
      </p>

      {/* Budget vs actual */}
      <Card>
        <CardHeader>
          <CardTitle className="capitalize">{period} budget</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold tabular-nums">
                {formatCents(spent)}
              </p>
              <p className="text-xs text-muted-foreground">
                {target > 0
                  ? `of ${overall?.extrapolated ? "≈ " : ""}${formatCents(target)} budgeted`
                  : "spent"}
              </p>
            </div>
            {target > 0 && (
              <p
                className={cn(
                  "text-sm font-semibold tabular-nums",
                  over ? "text-destructive" : "text-success"
                )}
              >
                {over
                  ? `${formatCents(spent - target)} over`
                  : `${formatCents(remaining)} left`}
              </p>
            )}
          </div>
          {target > 0 ? (
            <>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn(
                    "h-full rounded-full",
                    over ? "bg-destructive" : "bg-primary"
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {overall?.extrapolated && (
                <p className="text-xs text-muted-foreground">
                  ≈ estimated from your {SOURCE_LABEL[overall.source]} budget.{" "}
                  <Link href="/budgets" className="underline">
                    Set a {period} one
                  </Link>{" "}
                  to override.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No {period} budget set yet.{" "}
              <Link href="/budgets" className="font-medium text-primary underline">
                Set one
              </Link>
            </p>
          )}
        </CardContent>
      </Card>

      {/* Top categories */}
      <Card>
        <CardHeader>
          <CardTitle>Top categories</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {topCategories.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No spending recorded for this period yet.
            </p>
          )}
          {topCategories.map(({ category, spent: catSpent, target: catTarget }) => (
            <div key={category?.id ?? "uncategorized"} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: category?.color ?? "#9ca3af" }}
                  />
                  {category?.name ?? "Uncategorized"}
                </span>
                <span className="tabular-nums">
                  {formatCents(catSpent)}
                  {catTarget ? (
                    <span className="text-muted-foreground">
                      {" "}
                      / {catTarget.extrapolated ? "≈ " : ""}
                      {formatCents(catTarget.amountCents)}
                    </span>
                  ) : null}
                </span>
              </div>
              {catTarget ? (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      catSpent > catTarget.amountCents
                        ? "bg-destructive"
                        : "bg-primary"
                    )}
                    style={{
                      width: `${Math.min(100, Math.round((catSpent / catTarget.amountCents) * 100))}%`,
                    }}
                  />
                </div>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recent expenses */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent expenses</CardTitle>
          <Link
            href="/expenses"
            className="text-xs font-medium text-primary underline"
          >
            See all
          </Link>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-border">
          {recent.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nothing yet —{" "}
              <Link href="/add" className="font-medium text-primary underline">
                add your first expense
              </Link>
              .
            </p>
          )}
          {recent.map((expense) => (
            <Link
              key={expense.id}
              href={`/expenses/${expense.id}`}
              className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {expense.note || expense.category?.name || "Expense"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {toYmd(expense.date)}
                  {expense.category ? ` · ${expense.category.name}` : ""}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold tabular-nums">
                {formatCents(expense.amountCents)}
              </p>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
