"use server";

import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { parseAmountToCents } from "@/lib/money";
import { parseYmd } from "@/lib/periods";

export type ExpenseFormState = { error?: string } | undefined;

async function readExpenseForm(userId: string, formData: FormData) {
  const amountCents = parseAmountToCents(String(formData.get("amount") ?? ""));
  if (amountCents === null) {
    return { error: "Enter a valid amount greater than zero." as const };
  }

  const date = parseYmd(String(formData.get("date") ?? ""));
  if (!date) return { error: "Enter a valid date." as const };

  const rawCategory = String(formData.get("categoryId") ?? "");
  let categoryId: string | null = null;
  if (rawCategory) {
    const category = await prisma.category.findFirst({
      where: { id: rawCategory, userId },
      select: { id: true },
    });
    if (!category) return { error: "Unknown category." as const };
    categoryId = category.id;
  }

  const note = String(formData.get("note") ?? "").trim() || null;
  return { data: { amountCents, date, categoryId, note } };
}

export async function createExpense(
  _prev: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const userId = await requireUserId();
  const parsed = await readExpenseForm(userId, formData);
  if ("error" in parsed) return { error: parsed.error };

  await prisma.expense.create({ data: { userId, ...parsed.data } });

  revalidatePath("/");
  revalidatePath("/expenses");
  redirect(String(formData.get("returnTo") ?? "/"));
}

export async function updateExpense(
  _prev: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");

  const existing = await prisma.expense.findFirst({ where: { id, userId } });
  if (!existing) return { error: "Expense not found." };

  const parsed = await readExpenseForm(userId, formData);
  if ("error" in parsed) return { error: parsed.error };

  await prisma.expense.update({ where: { id }, data: parsed.data });

  revalidatePath("/");
  revalidatePath("/expenses");
  redirect("/expenses");
}

export async function deleteExpense(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");

  await prisma.expense.deleteMany({ where: { id, userId } });

  revalidatePath("/");
  revalidatePath("/expenses");
  refresh();
}
