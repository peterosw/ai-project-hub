import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { today, toYmd } from "@/lib/periods";
import { ExpenseForm } from "@/components/expense-form";

export const metadata: Metadata = { title: "Edit expense" };

export default async function EditExpensePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const userId = await requireUserId();
  const { id } = await params;

  const [expense, categories] = await Promise.all([
    prisma.expense.findFirst({ where: { id, userId } }),
    prisma.category.findMany({
      where: { userId, active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!expense) notFound();

  return (
    <div className="mt-2 flex flex-col gap-4">
      <h1 className="text-lg font-semibold">Edit expense</h1>
      <ExpenseForm
        categories={categories}
        today={toYmd(today())}
        expense={{
          id: expense.id,
          amount: (expense.amountCents / 100).toFixed(2),
          date: toYmd(expense.date),
          categoryId: expense.categoryId ?? "",
          note: expense.note ?? "",
        }}
      />
    </div>
  );
}
