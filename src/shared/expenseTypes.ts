export const expenseCategories = [
  'accommodation',
  'transportation',
  'meals',
  'other'
] as const;

export type ExpenseCategory = (typeof expenseCategories)[number];
export type ExpenseStatus = 'ready' | 'needs_review';
export type ReportStatus = 'draft' | 'submitted_demo';

export interface Expense {
  id: string;
  merchant: string | null;
  date: string | null;
  description: string | null;
  category: ExpenseCategory;
  currency: string | null;
  subtotal: string | null;
  tax: string | null;
  total: string | null;
  status: ExpenseStatus;
  sourceFileName: string | null;
  sourceReference: string | null;
  warnings: string[];
}

export interface ExpenseReport {
  id: string;
  title: string | null;
  destination: string | null;
  startDate: string | null;
  endDate: string | null;
  status: ReportStatus;
  expenses: Expense[];
  warnings: string[];
}

export type ExpenseReportInput = Omit<ExpenseReport, 'id' | 'status' | 'expenses'> & {
  id?: string;
  status: 'draft';
  expenses: Array<Omit<Expense, 'id'> & { id?: string }>;
};

export const categoryLabels: Record<ExpenseCategory, string> = {
  accommodation: 'Accommodation',
  transportation: 'Transportation',
  meals: 'Meals',
  other: 'Other'
};
