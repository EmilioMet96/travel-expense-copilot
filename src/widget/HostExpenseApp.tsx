import { useApp } from '@modelcontextprotocol/ext-apps/react';
import { useEffect, useState } from 'react';
import type { ExpenseReport } from '../shared/expenseTypes';
import { parseExpenseReport } from '../shared/expenseSchema';
import { ExpenseApp } from './ExpenseApp';

export function HostExpenseApp() {
  const [report, setReport] = useState<ExpenseReport | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const { app, error } = useApp({
    appInfo: { name: 'Travel Expense Copilot', version: '0.1.0' },
    capabilities: {},
    onAppCreated: (instance) => {
      instance.ontoolresult = async (result) => {
        try {
          const candidate =
            (result.structuredContent as { report?: unknown } | undefined)?.report;
          setReport(parseExpenseReport(candidate));
          setValidationError(null);
        } catch {
          setValidationError(
            'The expense data received from the agent could not be validated. No data was displayed.'
          );
        }
      };
      instance.onerror = (appError) => {
        setValidationError(`The Cowork widget connection failed: ${appError.message}`);
      };
    }
  });

  useEffect(() => {
    if (!app) return;
    document.documentElement.dataset.theme = app.getHostContext()?.theme ?? 'light';
  }, [app]);

  if (error || validationError) {
    return (
      <main className="app-shell">
        <div className="error-state" role="alert">
          <strong>Expense widget unavailable</strong>
          <span>{validationError ?? error?.message}</span>
        </div>
      </main>
    );
  }

  if (!app || !report) {
    return (
      <main className="loading" aria-live="polite">
        Waiting for validated expense data from Cowork…
      </main>
    );
  }

  return <ExpenseApp initialReport={report} />;
}
