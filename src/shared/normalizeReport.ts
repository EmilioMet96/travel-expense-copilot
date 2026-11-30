import { randomUUID } from 'node:crypto';
import { expenseReportInputSchema } from './expenseSchema.js';
import { type ExpenseReport } from './expenseTypes.js';

export function normalizeReportInput(value: unknown): ExpenseReport {
  const input = expenseReportInputSchema.parse(value);
  return {
    ...input,
    status: 'draft',
    id: input.id ?? randomUUID(),
    expenses: input.expenses.map((expense) => ({
      ...expense,
      id: expense.id ?? randomUUID()
    }))
  };
}
