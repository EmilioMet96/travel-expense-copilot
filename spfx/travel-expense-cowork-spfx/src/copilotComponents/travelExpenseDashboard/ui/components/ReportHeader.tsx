import { Badge, Button } from '@fluentui/react-components';
import * as React from 'react';
import type { ExpenseReport } from '../../../../shared/expenseTypes';

interface Props {
  report: ExpenseReport;
  canSubmit: boolean;
  onAdd: () => void;
  onSubmit: () => void;
  onExpand?: () => void;
}

export function ReportHeader({ report, canSubmit, onAdd, onSubmit, onExpand }: Props) {
  return (
    <header className="report-header">
      <div>
        <p className="report-kicker">Travel expenses</p>
        <h1 className="report-title">{report.title || 'Untitled expense report'}</h1>
        <p className="report-meta">
          {report.destination || 'Destination not specified'} · {report.expenses.length} expense
          {report.expenses.length === 1 ? '' : 's'}
        </p>
      </div>
      <div className="header-actions">
        <Badge appearance="tint" color={report.status === 'draft' ? 'informative' : 'success'}>
          {report.status === 'draft' ? 'Draft · Demo' : 'Submitted · Demo'}
        </Badge>
        <div className="row-actions">
          {onExpand && (
            <Button appearance="secondary" onClick={onExpand}>
              Expand
            </Button>
          )}
          {report.status === 'draft' && (
            <Button appearance="secondary" onClick={onAdd}>
              Add expense
            </Button>
          )}
          <Button
            appearance="primary"
            disabled={!canSubmit || report.status !== 'draft'}
            onClick={onSubmit}
          >
            Submit
          </Button>
        </div>
      </div>
    </header>
  );
}
