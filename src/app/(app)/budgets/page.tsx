import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { formatCents } from "@/lib/money";
import { deleteBudgetTarget } from "@/lib/actions/budget-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BudgetForm } from "./budget-form";

export const metadata: Metadata = { title: "Budget targets" };

const PERIOD_LABEL = {
  DAILY: "Daily",
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
  YEARLY: "Yearly",
};
const PERIOD_UNIT = {
  DAILY: "day",
  WEEKLY: "week",
  MONTHLY: "month",
  YEARLY: "year",
};
const PERIOD_ORDER = { DAILY: 0, WEEKLY: 1, MONTHLY: 2, YEARLY: 3 };

export default async function BudgetsPage() {
  const userId = await requireUserId();
  const [targets, categories] = await Promise.all([
    prisma.budgetTarget.findMany({
      where: { userId },
      include: { category: true },
    }),
    prisma.category.findMany({
      where: { userId, active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const sorted = [...targets].sort(
    (a, b) =>
      PERIOD_ORDER[a.periodType] - PERIOD_ORDER[b.periodType] ||
      (a.category?.name ?? "").localeCompare(b.category?.name ?? "")
  );

  return (
    <div className="mt-2 flex flex-col gap-4">
      <h1 className="text-lg font-semibold">Budget targets</h1>

      <Card>
        <CardHeader>
          <CardTitle>Set a target</CardTitle>
        </CardHeader>
        <CardContent>
          <BudgetForm categories={categories} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current targets</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-border">
          {sorted.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No targets yet. Set a monthly one to get started.
            </p>
          )}
          {sorted.map((target) => (
            <div
              key={target.id}
              className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-medium">
                  {PERIOD_LABEL[target.periodType]}
                  {target.category ? ` · ${target.category.name}` : " · Overall"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatCents(target.amountCents)} per{" "}
                  {PERIOD_UNIT[target.periodType]}
                </p>
              </div>
              <form action={deleteBudgetTarget}>
                <input type="hidden" name="id" value={target.id} />
                <Button
                  variant="ghost"
                  size="icon"
                  type="submit"
                  title="Remove target"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </form>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
