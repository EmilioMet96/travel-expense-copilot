import { z } from 'zod';
import { expenseCategories, type Expense, type ExpenseReport } from './expenseTypes.js';

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
const decimalPattern = /^(?:0|[1-9]\d*)(?:\.\d{1,6})?$/;
const currencyPattern = /^[A-Z]{3}$/;
const supportedCurrencies = new Set(
  Intl.supportedValuesOf('currency').map((currency) => currency.toUpperCase())
);

function isIsoDate(value: string): boolean {
  if (!isoDatePattern.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export const nullableIsoDateSchema = z
  .string()
  .refine(isIsoDate, 'Must be a valid YYYY-MM-DD date.')
  .nullable();

export const nullableDecimalSchema = z
  .string()
  .regex(decimalPattern, 'Must be a non-negative decimal with at most 6 fractional digits.')
  .nullable();

export const nullableCurrencySchema = z
  .string()
  .refine(
    (value) => currencyPattern.test(value) && supportedCurrencies.has(value),
    'Must be a valid ISO 4217 currency code.'
  )
  .nullable();

export const expenseSchema = z.object({
  id: z.string().min(1).max(128),
  merchant: z.string().trim().min(1).max(160).nullable(),
  date: nullableIsoDateSchema,
  description: z.string().trim().max(500).nullable(),
  category: z.enum(expenseCategories),
  currency: nullableCurrencySchema,
  subtotal: nullableDecimalSchema,
  tax: nullableDecimalSchema,
  total: nullableDecimalSchema,
  status: z.enum(['ready', 'needs_review']),
  sourceFileName: z.string().trim().max(255).nullable(),
  sourceReference: z.string().trim().max(2048).nullable(),
  warnings: z.array(z.string().trim().min(1).max(300)).max(30)
});

const expenseReportShape = {
  id: z.string().min(1).max(128),
  title: z.string().trim().min(1).max(160).nullable(),
  destination: z.string().trim().min(1).max(160).nullable(),
  startDate: nullableIsoDateSchema,
  endDate: nullableIsoDateSchema,
  expenses: z.array(expenseSchema).min(1).max(100),
  warnings: z.array(z.string().trim().min(1).max(300)).max(50)
};

export const expenseReportSchema = z
  .object({ ...expenseReportShape, status: z.enum(['draft', 'submitted_demo']) })
  .superRefine(validateReport);

export const expenseReportInputSchema = z
  .object({
    ...expenseReportShape,
    id: z.string().min(1).max(128).optional(),
    status: z.literal('draft').optional().default('draft'),
    expenses: z.array(expenseSchema.extend({ id: z.string().min(1).max(128).optional() }))
      .min(1, 'At least one expense is required.')
      .max(100)
  })
  .superRefine((report, context) => {
    const ids = report.expenses.flatMap((expense) => expense.id ? [expense.id] : []);
    if (ids.length !== new Set(ids).size) {
      context.addIssue({
        code: 'custom',
        message: 'Expense IDs must be unique.'
      });
    }
  });

function validateReport(
  report: Pick<ExpenseReport, 'expenses' | 'startDate' | 'endDate'>,
  context: z.RefinementCtx
): void {
  if (report.startDate && report.endDate && report.startDate > report.endDate) {
    context.addIssue({
      code: 'custom',
      path: ['endDate'],
      message: 'End date must not be before start date.'
    });
  }

  const ids = report.expenses.map((expense) => expense.id);
  if (ids.length !== new Set(ids).size) {
    context.addIssue({
      code: 'custom',
      path: ['expenses'],
      message: 'Expense IDs must be unique.'
    });
  }
}

export function reviewExpense(expense: Expense): Expense {
  const missing: string[] = [];
  if (!expense.merchant) missing.push('Merchant is required.');
  if (!expense.date) missing.push('Date is required.');
  if (!expense.currency) missing.push('Currency is required.');
  if (!expense.total) missing.push('Total is required.');

  const preservedWarnings = expense.warnings.filter((warning) =>
    !['Merchant is required.', 'Date is required.', 'Currency is required.', 'Total is required.'].includes(warning)
  );

  return {
    ...expense,
    status: missing.length > 0 ? 'needs_review' : 'ready',
    warnings: [...preservedWarnings, ...missing]
  };
}

export function parseExpenseReport(value: unknown): ExpenseReport {
  return expenseReportSchema.parse(value);
}
