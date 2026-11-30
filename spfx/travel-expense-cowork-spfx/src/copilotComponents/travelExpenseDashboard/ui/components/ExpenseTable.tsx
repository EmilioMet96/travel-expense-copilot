import { Badge, Button } from '@fluentui/react-components';
import * as React from 'react';
import { categoryLabels, type Expense } from '../../../../shared/expenseTypes';
import { formatMoney } from '../../../../shared/expenseMath';

interface Props {
  expenses: Expense[];
  readOnly: boolean;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

export function ExpenseTable({ expenses, readOnly, onEdit, onDelete }: Props) {
  if (expenses.length === 0) {
    return (
      <div className="empty-state" role="status">
        <strong>No expenses in this draft.</strong>
        <span>Add a manual expense before submitting.</span>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="expense-table">
        <thead>
          <tr>
            <th>Merchant</th>
            <th>Date</th>
            <th>Category</th>
            <th>Description</th>
            <th>Tax</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>
                <div className="merchant-cell">
                  <span>{expense.merchant || 'Missing merchant'}</span>
                  <span className="file-name">
                    {expense.sourceFileName || 'No source file reference'}
                  </span>
                </div>
              </td>
              <td>{expense.date || <span className="muted">Missing</span>}</td>
              <td>{categoryLabels[expense.category]}</td>
              <td>{expense.description || <span className="muted">No description</span>}</td>
              <td>
                {expense.tax && expense.currency
                  ? formatMoney(expense.tax, expense.currency)
                  : '—'}
              </td>
              <td>
                {expense.total && expense.currency
                  ? formatMoney(expense.total, expense.currency)
                  : 'Needs review'}
              </td>
              <td>
                <Badge
                  appearance="tint"
                  color={expense.status === 'ready' ? 'success' : 'warning'}
                >
                  {expense.status === 'ready' ? 'Ready' : 'Needs review'}
                </Badge>
              </td>
              <td>
                <div className="row-actions">
                  <Button
                    aria-label={`Edit ${expense.merchant || 'expense'}`}
                    appearance="subtle"
                    disabled={readOnly}
                    onClick={() => onEdit(expense)}
                  >
                    Edit
                  </Button>
                  <Button
                    aria-label={`Delete ${expense.merchant || 'expense'}`}
                    appearance="subtle"
                    disabled={readOnly}
                    onClick={() => onDelete(expense)}
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
