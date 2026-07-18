"use client";

import { useActionState } from "react";
import {
  createCategory,
  renameCategory,
  type CategoryFormState,
} from "@/lib/actions/category-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AddCategoryForm() {
  const [state, action, pending] = useActionState<CategoryFormState, FormData>(
    createCategory,
    undefined
  );

  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Input name="name" placeholder="New category name" required maxLength={40} />
        <input
          type="color"
          name="color"
          defaultValue="#6b7280"
          className="size-10 shrink-0 cursor-pointer rounded-md border border-input bg-card p-1"
          title="Color"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add"}
        </Button>
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}

export function EditCategoryForm({
  category,
}: {
  category: { id: string; name: string; color: string };
}) {
  const [state, action, pending] = useActionState<CategoryFormState, FormData>(
    renameCategory,
    undefined
  );

  return (
    <form action={action} className="flex flex-1 flex-col gap-1">
      <div className="flex items-center gap-2">
        <input type="hidden" name="id" value={category.id} />
        <input
          type="color"
          name="color"
          defaultValue={category.color}
          className="size-8 shrink-0 cursor-pointer rounded-md border border-input bg-card p-0.5"
          title="Color"
        />
        <Input
          name="name"
          defaultValue={category.name}
          required
          maxLength={40}
          className="h-8 text-sm"
        />
        <Button type="submit" variant="secondary" size="sm" disabled={pending}>
          {pending ? "…" : "Save"}
        </Button>
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
