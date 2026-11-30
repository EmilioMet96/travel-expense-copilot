import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  FluentProvider,
  IdPrefixProvider,
  webDarkTheme,
  webLightTheme
} from '@fluentui/react-components';
import {
  BaseCopilotComponent,
  createCopilotTextContent
} from '@microsoft/sp-copilot-component';
import type { ExpenseReport } from '../../shared/expenseTypes';
import { normalizeReportInput } from '../../shared/normalizeReport';
import type { ITravelExpenseDashboardCopilotComponentProperties } from './TravelExpenseDashboardCopilotComponentProperties';
import { ExpenseApp } from './ui/ExpenseApp';
import './ui/styles/app.scss';

export default class TravelExpenseDashboardCopilotComponent extends BaseCopilotComponent<ITravelExpenseDashboardCopilotComponentProperties> {
  private _root: Root | undefined;

  protected render(): void {
    if (!this._root) {
      this._root = createRoot(this.context.domElement);
    }

    let report: ExpenseReport;
    try {
      report = normalizeReportInput(this.properties.report);
    } catch {
      this._root.render(
        <div className="app-shell">
          <div className="error-state" role="alert">
            <strong>Expense report unavailable</strong>
            <span>
              Cowork supplied an invalid report. Review the warnings and ask the agent to call the
              tool again with valid structured data.
            </span>
          </div>
        </div>
      );
      return;
    }

    const canExpand = (this.hostContext.availableDisplayModes || []).indexOf('fullscreen') >= 0 &&
      this.hostContext.displayMode !== 'fullscreen';

    this._root.render(
      <IdPrefixProvider value="travel-expense-">
        <FluentProvider
          theme={this.hostContext.theme === 'dark' ? webDarkTheme : webLightTheme}
          targetDocument={this.context.domElement.ownerDocument}
          style={{ minHeight: '100%' }}
        >
          <ExpenseApp
            initialReport={report}
            onReportChange={(currentReport) => {
              void this.context.copilotBridge.updateModelContextAsync({
                content: [
                  createCopilotTextContent(
                    `Visible expense draft: ${currentReport.expenses.length} expenses, ` +
                    `${currentReport.expenses.filter((expense) => expense.status === 'needs_review').length} need review, ` +
                    `status ${currentReport.status}. Submission is simulated.`
                  )
                ],
                structuredContent: currentReport as unknown as Record<string, unknown>
              });
            }}
            onExpand={canExpand
              ? () => {
                  void this.requestDisplayModeAsync('fullscreen');
                }
              : undefined}
          />
        </FluentProvider>
      </IdPrefixProvider>
    );
  }

  protected async onTeardown(reason?: string): Promise<void> {
    this._root?.unmount();
    this._root = undefined;
    await super.onTeardown(reason);
  }
}
