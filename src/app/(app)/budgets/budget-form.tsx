"use client";

import { useActionState } from "react";
import {
  setBudgetTarget,
  type BudgetFormState,
} from "@/lib/actions/budget-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

type CategoryOption = { id: string; name: string };

export function BudgetForm({ categories }: { categories: CategoryOption[] }) {
  const [state, action, pending] = useActionState<BudgetFormState, FormData>(
    setBudgetTarget,
    undefined
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="periodType">Period</Label>
          <Select id="periodType" name="periodType" defaultValue="MONTHLY">
            <option value="DAILY">Daily</option>
            <option value="WEEKLY">Weekly</option>
            <option value="MONTHLY">Monthly</option>
            <option value="YEARLY">Yearly</option>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="amount">Amount</Label>
          <Input
            id="amount"
            name="amount"
            inputMode="decimal"
            placeholder="0.00"
            required
          />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="categoryId">Scope</Label>
        <Select id="categoryId" name="categoryId" defaultValue="">
          <option value="">Overall (all spending)</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name} only
            </option>
          ))}
        </Select>
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save target"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Saving a target for a period and scope that already has one replaces
        it. Periods you leave unset are estimated automatically from the ones
        you set — e.g. a weekly target also gives daily, monthly, and yearly
        figures.
      </p>
    </form>
  );
}
