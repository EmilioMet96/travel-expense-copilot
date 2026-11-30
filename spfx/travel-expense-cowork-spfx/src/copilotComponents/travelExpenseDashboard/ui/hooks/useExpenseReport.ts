import { useMemo, useState } from 'react';
import { expenseSchema, reviewExpense } from '../../../../shared/expenseSchema';
import type { Expense, ExpenseReport } from '../../../../shared/expenseTypes';

function validateExpense(expense: Expense): Expense {
  const reviewed = reviewExpense(expense);
  const validation = expenseSchema.safeParse(reviewed);
  if (validation.success) return reviewed;

  const messages = validation.error.issues.map((issue) => issue.message);
  return {
    ...reviewed,
    status: 'needs_review',
    warnings: Array.from(new Set(reviewed.warnings.concat(messages)))
  };
}

function createEmptyExpense(): Expense {
  return validateExpense({
    id: crypto.randomUUID(),
    merchant: null,
    date: null,
    description: null,
    category: 'other',
    currency: null,
    subtotal: null,
    tax: null,
    total: null,
    status: 'needs_review',
    sourceFileName: null,
    sourceReference: null,
    warnings: []
  });
}

export function useExpenseReport(initialReport: ExpenseReport) {
  const [report, setReport] = useState<ExpenseReport>(() => ({
    ...initialReport,
    status: 'draft' as const,
    expenses: initialReport.expenses.map(validateExpense)
  }));

  const canSubmit = useMemo(
    () =>
      report.expenses.length > 0 &&
      report.expenses.every((expense) => expense.status === 'ready'),
    [report.expenses]
  );

  const updateExpense = (updated: Expense): void => {
    const validated = validateExpense(updated);
    setReport((current) => ({
      ...current,
      expenses: current.expenses.map((expense) =>
        expense.id === validated.id ? validated : expense
      )
    }));
  };

  const addExpense = (): string => {
    const expense = createEmptyExpense();
    setReport((current) => ({
      ...current,
      status: 'draft',
      expenses: [...current.expenses, expense]
    }));
    return expense.id;
  };

  const deleteExpense = (id: string): void => {
    setReport((current) => ({
      ...current,
      expenses: current.expenses.filter((expense) => expense.id !== id)
    }));
  };

  const submitDemo = (): void => {
    if (!canSubmit || report.status !== 'draft') return;
    setReport((current) => ({ ...current, status: 'submitted_demo' }));
  };

  return { report, canSubmit, updateExpense, addExpense, deleteExpense, submitDemo };
}
