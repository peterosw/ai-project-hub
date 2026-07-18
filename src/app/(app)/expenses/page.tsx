import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { formatCents } from "@/lib/money";
import { parseYmd, toYmd } from "@/lib/periods";
import { deleteExpense } from "@/lib/actions/expense-actions";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Expense history" };

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{
    from?: string;
    to?: string;
    category?: string;
    q?: string;
  }>;
}) {
  const userId = await requireUserId();
  const params = await searchParams;

  const from = params.from ? parseYmd(params.from) : null;
  const to = params.to ? parseYmd(params.to) : null;
  const categoryFilter = params.category || "";
  const query = (params.q || "").trim();

  const [categories, expenses] = await Promise.all([
    prisma.category.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    }),
    prisma.expense.findMany({
      where: {
        userId,
        ...(from || to
          ? {
              date: {
                ...(from ? { gte: from } : {}),
                ...(to ? { lte: to } : {}),
              },
            }
          : {}),
        ...(categoryFilter === "none"
          ? { categoryId: null }
          : categoryFilter
            ? { categoryId: categoryFilter }
            : {}),
        ...(query
          ? { note: { contains: query, mode: "insensitive" as const } }
          : {}),
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 200,
      include: { category: true },
    }),
  ]);

  const total = expenses.reduce((sum, e) => sum + e.amountCents, 0);

  return (
    <div className="mt-2 flex flex-col gap-4">
      <h1 className="text-lg font-semibold">Expense history</h1>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <form method="get" className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Input
                name="q"
                placeholder="Search notes…"
                defaultValue={query}
              />
            </div>
            <Input name="from" type="date" defaultValue={params.from ?? ""} />
            <Input name="to" type="date" defaultValue={params.to ?? ""} />
            <Select
              name="category"
              defaultValue={categoryFilter}
              className="col-span-2"
            >
              <option value="">All categories</option>
              <option value="none">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Button type="submit" variant="secondary" className="col-span-1">
              Apply filters
            </Button>
            <Button variant="ghost" className="col-span-1" formAction="/expenses">
              Clear
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        {expenses.length} expense{expenses.length === 1 ? "" : "s"} ·{" "}
        <span className="font-medium text-foreground">{formatCents(total)}</span>{" "}
        total
      </p>

      <Card>
        <CardContent className="flex flex-col divide-y divide-border pt-4">
          {expenses.length === 0 && (
            <p className="py-2 text-sm text-muted-foreground">
              No expenses match these filters.
            </p>
          )}
          {expenses.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center gap-2 py-2.5 first:pt-0 last:pb-0"
            >
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: expense.category?.color ?? "#9ca3af" }}
              />
              <div className="min-w-0 flex-1">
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
              <Link
                href={`/expenses/${expense.id}`}
                className="shrink-0 rounded-md p-2 text-muted-foreground hover:bg-secondary"
                title="Edit"
              >
                <Pencil className="size-4" />
              </Link>
              <form action={deleteExpense}>
                <input type="hidden" name="id" value={expense.id} />
                <Button
                  variant="ghost"
                  size="icon"
                  type="submit"
                  title="Delete"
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
