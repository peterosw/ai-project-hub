import type { Metadata } from "next";
import { Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import {
  deleteCategory,
  toggleCategoryActive,
} from "@/lib/actions/category-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AddCategoryForm, EditCategoryForm } from "./category-forms";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const userId = await requireUserId();
  const categories = await prisma.category.findMany({
    where: { userId },
    orderBy: [{ active: "desc" }, { name: "asc" }],
    include: { _count: { select: { expenses: true } } },
  });

  return (
    <div className="mt-2 flex flex-col gap-4">
      <h1 className="text-lg font-semibold">Categories</h1>

      <Card>
        <CardContent className="pt-4">
          <AddCategoryForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your categories</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-border">
          {categories.length === 0 && (
            <p className="text-sm text-muted-foreground">No categories yet.</p>
          )}
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center gap-2 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="flex flex-1 flex-col gap-1">
                <EditCategoryForm category={category} />
                <p className="text-xs text-muted-foreground">
                  {category._count.expenses} expense
                  {category._count.expenses === 1 ? "" : "s"}
                  {category.active ? "" : " · archived"}
                </p>
              </div>
              <form action={toggleCategoryActive}>
                <input type="hidden" name="id" value={category.id} />
                <Button
                  variant="ghost"
                  size="icon"
                  type="submit"
                  title={category.active ? "Archive" : "Restore"}
                  className="text-muted-foreground"
                >
                  {category.active ? (
                    <Archive className="size-4" />
                  ) : (
                    <ArchiveRestore className="size-4" />
                  )}
                </Button>
              </form>
              <form action={deleteCategory}>
                <input type="hidden" name="id" value={category.id} />
                <Button
                  variant="ghost"
                  size="icon"
                  type="submit"
                  title="Delete (expenses are kept as uncategorized)"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </form>
            </div>
          ))}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Archiving hides a category from the add-expense form without touching
        history. Deleting keeps its expenses as uncategorized.
      </p>
    </div>
  );
}
