"use server";

import { refresh, revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";

export type CategoryFormState = { error?: string } | undefined;

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export async function createCategory(
  _prev: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  const userId = await requireUserId();

  const name = String(formData.get("name") ?? "").trim();
  if (!name || name.length > 40)
    return { error: "Category name must be 1–40 characters." };

  const rawColor = String(formData.get("color") ?? "");
  const color = HEX_COLOR.test(rawColor) ? rawColor : "#6b7280";

  const existing = await prisma.category.findUnique({
    where: { userId_name: { userId, name } },
  });
  if (existing) return { error: "A category with this name already exists." };

  await prisma.category.create({ data: { userId, name, color } });

  revalidatePath("/categories");
  refresh();
}

export async function renameCategory(
  _prev: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");

  const name = String(formData.get("name") ?? "").trim();
  if (!name || name.length > 40)
    return { error: "Category name must be 1–40 characters." };

  const rawColor = String(formData.get("color") ?? "");

  const category = await prisma.category.findFirst({ where: { id, userId } });
  if (!category) return { error: "Category not found." };

  const duplicate = await prisma.category.findUnique({
    where: { userId_name: { userId, name } },
  });
  if (duplicate && duplicate.id !== id)
    return { error: "A category with this name already exists." };

  await prisma.category.update({
    where: { id },
    data: {
      name,
      color: HEX_COLOR.test(rawColor) ? rawColor : category.color,
    },
  });

  revalidatePath("/categories");
  refresh();
}

export async function toggleCategoryActive(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");

  const category = await prisma.category.findFirst({ where: { id, userId } });
  if (!category) return;

  await prisma.category.update({
    where: { id },
    data: { active: !category.active },
  });

  revalidatePath("/categories");
  refresh();
}

export async function deleteCategory(formData: FormData) {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");

  // Expenses keep their record with category set to null (SetNull);
  // category-scoped budget targets are removed with the category (Cascade).
  await prisma.category.deleteMany({ where: { id, userId } });

  revalidatePath("/categories");
  revalidatePath("/");
  refresh();
}
