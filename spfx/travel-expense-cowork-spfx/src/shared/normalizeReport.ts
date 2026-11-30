import { expenseReportInputSchema } from './expenseSchema';
import type { ExpenseReport } from './expenseTypes';

export function normalizeReportInput(value: unknown): ExpenseReport {
  const input = expenseReportInputSchema.parse(value);
  return {
    ...input,
    id: input.id ?? crypto.randomUUID(),
    status: 'draft',
    expenses: input.expenses.map((expense) => ({
      ...expense,
      id: expense.id ?? crypto.randomUUID()
    }))
  };
}
