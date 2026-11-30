import { sumDecimals, totalsByCurrency } from './expenseMath';
import type { Expense } from './expenseTypes';

const baseExpense: Expense = {
  id: 'expense-1',
  merchant: 'Sample',
  date: '2026-11-12',
  description: 'Sample expense',
  category: 'other',
  currency: 'USD',
  subtotal: null,
  tax: null,
  total: '0.10',
  status: 'ready',
  sourceFileName: null,
  sourceReference: null,
  warnings: []
};

describe('SPFx expense math', () => {
  it('adds decimals without floating point or BigInt', () => {
    expect(sumDecimals(['0.1', '0.2', '10.000001'])).toBe('10.300001');
  });

  it('keeps currencies separate', () => {
    expect(totalsByCurrency([
      baseExpense,
      { ...baseExpense, id: 'expense-2', total: '0.20' },
      { ...baseExpense, id: 'expense-3', currency: 'MXN', total: '10.00' }
    ]).map(({ currency, amount }) => ({ currency, amount }))).toEqual([
      { currency: 'MXN', amount: '10.00' },
      { currency: 'USD', amount: '0.30' }
    ]);
  });
});
