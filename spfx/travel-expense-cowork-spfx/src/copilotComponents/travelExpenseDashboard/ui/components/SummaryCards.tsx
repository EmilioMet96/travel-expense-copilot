import * as React from 'react';
import type { Expense } from '../../../../shared/expenseTypes';
import { totalsByCategory, totalsByCurrency } from '../../../../shared/expenseMath';

export function SummaryCards({ expenses }: { expenses: Expense[] }) {
  const totals = totalsByCurrency(expenses);
  const categoryTotals = totalsByCategory(expenses);
  const reviewCount = expenses.filter((expense) => expense.status === 'needs_review').length;

  return (
    <>
      <section className="summary-grid" aria-label="Report summary">
        <article className="kpi-card">
          <p className="kpi-label">Report total</p>
          {totals.length > 0 ? (
            totals.map((total) => (
              <p className="kpi-value" key={total.currency}>{total.display}</p>
            ))
          ) : (
            <p className="kpi-value">—</p>
          )}
          <p className="kpi-secondary">Currencies are never combined.</p>
        </article>
        <article className="kpi-card">
          <p className="kpi-label">Expenses</p>
          <p className="kpi-value">{expenses.length}</p>
          <p className="kpi-secondary">{reviewCount} need review</p>
        </article>
        <article className="kpi-card">
          <p className="kpi-label">Review status</p>
          <p className="kpi-value">{reviewCount === 0 ? 'Ready' : 'Incomplete'}</p>
          <p className="kpi-secondary">
            {reviewCount === 0 ? 'All required fields are complete.' : 'Complete highlighted rows.'}
          </p>
        </article>
      </section>
      <section>
        <div className="section-heading">
          <h2>Category breakdown</h2>
        </div>
        <div className="category-list" aria-label="Totals by category">
          {categoryTotals.length === 0 ? (
            <p className="muted">No amounts available yet.</p>
          ) : (
            categoryTotals.map((total) => (
              <div className="category-item" key={`${total.category}-${total.currency}`}>
                <span>{total.label}</span>
                <span className="category-amount">{total.display}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
