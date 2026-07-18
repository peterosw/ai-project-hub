import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { today, toYmd } from "@/lib/periods";
import { ExpenseForm } from "@/components/expense-form";

export const metadata: Metadata = { title: "Add expense" };

export default async function AddExpensePage() {
  const userId = await requireUserId();
  const categories = await prisma.category.findMany({
    where: { userId, active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="mt-2 flex flex-col gap-4">
      <h1 className="text-lg font-semibold">Add expense</h1>
      <ExpenseForm categories={categories} today={toYmd(today())} />
    </div>
  );
}
