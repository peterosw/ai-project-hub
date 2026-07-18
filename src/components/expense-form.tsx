"use client";

import { useActionState } from "react";
import {
  createExpense,
  updateExpense,
  type ExpenseFormState,
} from "@/lib/actions/expense-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

type CategoryOption = { id: string; name: string };

export function ExpenseForm({
  categories,
  today,
  expense,
  returnTo = "/",
}: {
  categories: CategoryOption[];
  today: string;
  expense?: {
    id: string;
    amount: string;
    date: string;
    categoryId: string;
    note: string;
  };
  returnTo?: string;
}) {
  const action = expense ? updateExpense : createExpense;
  const [state, formAction, pending] = useActionState<
    ExpenseFormState,
    FormData
  >(action, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {expense && <input type="hidden" name="id" value={expense.id} />}
      <input type="hidden" name="returnTo" value={returnTo} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="amount">Amount</Label>
        <Input
          id="amount"
          name="amount"
          inputMode="decimal"
          placeholder="0.00"
          autoFocus={!expense}
          defaultValue={expense?.amount}
          className="h-14 text-2xl font-semibold tabular-nums"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          name="date"
          type="date"
          defaultValue={expense?.date ?? today}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="categoryId">Category</Label>
        <Select
          id="categoryId"
          name="categoryId"
          defaultValue={expense?.categoryId ?? ""}
        >
          <option value="">Uncategorized</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="note">Note / merchant (optional)</Label>
        <Input
          id="note"
          name="note"
          maxLength={200}
          placeholder="e.g. Woolworths"
          defaultValue={expense?.note}
        />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" size="lg" disabled={pending}>
        {pending
          ? "Saving…"
          : expense
            ? "Save changes"
            : "Save expense"}
      </Button>
    </form>
  );
}
