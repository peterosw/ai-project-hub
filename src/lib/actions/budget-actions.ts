"use server";

import { refresh, revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { parseAmountToCents } from "@/lib/money";
import type { PeriodType } from "@/generated/prisma/enums";

export type BudgetFormState = { error?: string } | undefined;

function parsePeriodType(raw: string): PeriodType | null {
  return raw === "DAILY" ||
    raw === "WEEKLY" ||
    raw === "MONTHLY" ||
    raw === "YEARLY"
    ? raw
    : null;
}

export async function setBudgetTarget(
  _prev: BudgetFormState,
  formData: FormData
): Promise<BudgetFormState> {
  const userId = await requireUserId();

  const periodType = parsePeriodType(String(formData.get("periodType") ?? ""));
  if (!periodType) return { error: "Choose a period." };

  const amountCents = parseAmountToCents(String(formData.get("amount") ?? ""));
  if (amountCents === null)
    return { error: "Enter a valid amount greater than zero." };

  const rawCategory = String(formData.get("categoryId") ?? "");
  let categoryId: string | null = null;
  if (rawCategory) {
    const category = await prisma.category.findFirst({
      where: { id: rawCategory, userId },
      select: { id: true },
    });
    if (!category) return { error: "Unknown category." };
    categoryId = category.id;
  }

  // The (userId, periodType, categoryId) unique index doesn't cover NULL
  // categoryId rows, so upsert overall targets manually.
  const existing = await prisma.budgetTarget.findFirst({
    where: { userId, periodType, categoryId },
  });
  if (existing) {
    await prisma.budgetTarget.update({
      where: { id: existing.id },
      data: { amountCents },
    });
  } else {
    await prisma.budgetTarget.create({
      data: { userId, periodType, amountCents, categoryId },
    });
  }

  revalidatePath("/budgets");
  revalidatePath("/");
  refresh();
}

export async function deleteBudgetTarget(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");

  await prisma.budgetTarget.deleteMany({ where: { id, userId } });

  revalidatePath("/budgets");
  revalidatePath("/");
  refresh();
}
