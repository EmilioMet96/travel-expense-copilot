import { expenseReportInputSchema, reviewExpense } from './expenseSchema';
import type { Expense } from './expenseTypes';

const report = {
  title: 'Monterrey trip',
  destination: 'Monterrey',
  startDate: null,
  endDate: null,
  status: 'draft',
  expenses: [
    {
      merchant: 'Hotel Example',
      date: '2026-11-12',
      description: 'Hotel',
      category: 'accommodation',
      currency: 'MXN',
      subtotal: '3000.00',
      tax: '480.00',
      total: '3480.00',
      status: 'ready',
      sourceFileName: 'hotel.pdf',
      sourceReference: null,
      warnings: []
    }
  ],
  warnings: ['SYNTHETIC DATA FOR LOCAL DEMONSTRATION ONLY']
};

describe('SPFx expense schema', () => {
  it('accepts the Cowork tool payload and optional local IDs', () => {
    expect(expenseReportInputSchema.parse(report)).toMatchObject({ status: 'draft' });
  });

  it('rejects submitted state from the agent', () => {
    expect(() => expenseReportInputSchema.parse({
      ...report,
      status: 'submitted_demo'
    })).toThrow();
  });

  it('marks missing required values for review', () => {
    const expense = reviewExpense({
      ...report.expenses[0],
      id: 'expense-1',
      total: null,
      currency: null
    } as Expense);
    expect(expense.status).toBe('needs_review');
    expect(expense.warnings).toContain('Currency is required.');
    expect(expense.warnings).toContain('Total is required.');
  });
});
