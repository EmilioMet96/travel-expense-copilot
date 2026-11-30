import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle
} from '@fluentui/react-components';
import * as React from 'react';
import { useState } from 'react';
import type { Expense, ExpenseReport } from '../../../shared/expenseTypes';
import { ExpenseEditor } from './components/ExpenseEditor';
import { ExpenseTable } from './components/ExpenseTable';
import { ReportHeader } from './components/ReportHeader';
import { SummaryCards } from './components/SummaryCards';
import { useExpenseReport } from './hooks/useExpenseReport';

interface ExpenseAppProps {
  initialReport: ExpenseReport;
  onReportChange?: (report: ExpenseReport) => void;
  onExpand?: () => void;
}

export function ExpenseApp({ initialReport, onReportChange, onExpand }: ExpenseAppProps) {
  const { report, canSubmit, updateExpense, addExpense, deleteExpense, submitDemo } =
    useExpenseReport(initialReport);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [receiptId] = useState(() => `DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`);
  const editingExpense = report.expenses.find((expense) => expense.id === editingId) ?? null;

  React.useEffect(() => {
    onReportChange?.(report);
  }, [onReportChange, report]);

  const handleAdd = (): void => {
    setEditingId(addExpense());
  };

  return (
    <main className="app-shell">
      <section className="app-card" aria-label="Travel expense report">
        <ReportHeader
          report={report}
          canSubmit={canSubmit}
          onAdd={handleAdd}
          onSubmit={() => setConfirmSubmit(true)}
          onExpand={onExpand}
        />
        <div className="content">
          {report.warnings.length > 0 && (
            <div className="notice" role="status">
              <strong>Demo data notice</strong>
              {report.warnings.map((warning) => <span key={warning}>{warning}</span>)}
            </div>
          )}

          <SummaryCards expenses={report.expenses} />

          <div className="toolbar">
            <div className="section-heading-row">
              <h2>Expenses</h2>
            </div>
            {!canSubmit && report.status === 'draft' && (
              <span className="muted">Complete all required fields before submitting.</span>
            )}
          </div>

          <ExpenseTable
            expenses={report.expenses}
            readOnly={report.status === 'submitted_demo'}
            onEdit={(expense) => setEditingId(expense.id)}
            onDelete={setPendingDelete}
          />

          {report.expenses.some((expense) => expense.warnings.length > 0) && (
            <div className="notice" aria-live="polite">
              <strong>Items that need attention</strong>
              {report.expenses.reduce<React.ReactElement[]>((items, expense) => {
                if (expense.warnings.length === 0) return items;
                return items.concat(
                  expense.warnings.map((warning) => (
                    <span key={`${expense.id}-${warning}`}>
                      {expense.merchant || 'Unnamed expense'}: {warning}
                    </span>
                  ))
                );
              }, [])}
            </div>
          )}

          {report.status === 'submitted_demo' && (
            <section className="submitted-card" aria-live="assertive">
              <h2>Demonstration submission confirmed</h2>
              <p>
                Demonstration: report submitted in simulation. No data was saved and no
                reimbursement was initiated.
              </p>
              <p><strong>Local demo receipt:</strong> {receiptId}</p>
              <p className="muted">This identifier exists only in this widget session.</p>
            </section>
          )}
        </div>
        <footer className="demo-footer">
          <span>PoC · No persistence</span>
          <span>Edits stay in this widget invocation.</span>
        </footer>
      </section>

      <ExpenseEditor
        expense={editingExpense}
        onClose={() => setEditingId(null)}
        onSave={(expense) => {
          updateExpense(expense);
          setEditingId(null);
        }}
      />

      <Dialog
        open={Boolean(pendingDelete)}
        onOpenChange={(_, data) => !data.open && setPendingDelete(null)}
      >
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Delete expense?</DialogTitle>
            <DialogContent>
              This removes {pendingDelete?.merchant || 'the expense'} from the local draft.
              The original source document is not modified.
            </DialogContent>
            <DialogActions>
              <Button appearance="secondary" onClick={() => setPendingDelete(null)}>Cancel</Button>
              <Button
                appearance="primary"
                onClick={() => {
                  if (pendingDelete) deleteExpense(pendingDelete.id);
                  setPendingDelete(null);
                }}
              >
                Delete
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>

      <Dialog
        open={confirmSubmit}
        onOpenChange={(_, data) => {
          if (!data.open) setConfirmSubmit(false);
        }}
      >
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Submit simulated report?</DialogTitle>
            <DialogContent>
              This action only changes the state of this widget. It does not save data, call an
              expense API, approve a report, or start a reimbursement.
            </DialogContent>
            <DialogActions>
              <Button appearance="secondary" onClick={() => setConfirmSubmit(false)}>Cancel</Button>
              <Button
                appearance="primary"
                disabled={!canSubmit || report.status !== 'draft'}
                onClick={() => {
                  submitDemo();
                  setConfirmSubmit(false);
                }}
              >
                Confirm demo submission
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </main>
  );
}
