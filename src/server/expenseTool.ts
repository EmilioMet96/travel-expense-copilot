import type { CallToolResult } from '@modelcontextprotocol/server';
import { normalizeReportInput } from '../shared/normalizeReport.js';
import type { ExpenseReport } from '../shared/expenseTypes.js';

export const EXPENSE_TOOL_NAME = 'show_expense_report';
export const EXPENSE_RESOURCE_URI = 'ui://travel-expenses/dashboard';

export function buildExpenseToolResult(input: unknown): CallToolResult {
  const report = normalizeReportInput(input);
  return {
    content: [
      {
        type: 'text',
        text:
          'Expense report validated. Review and edit it in the interactive demo widget. ' +
          'Submission is simulated and does not save data or initiate reimbursement.'
      }
    ],
    structuredContent: {
      report: report as ExpenseReport
    }
  };
}
