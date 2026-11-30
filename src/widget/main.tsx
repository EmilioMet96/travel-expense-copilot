import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { createRoot } from 'react-dom/client';
import demoFixture from '../../fixtures/demo-report.json';
import { parseExpenseReport } from '../shared/expenseSchema';
import { ExpenseApp } from './ExpenseApp';
import { HostExpenseApp } from './HostExpenseApp';
import './styles/app.css';

const isLocalDemo = new URLSearchParams(window.location.search).has('demo');
const root = document.getElementById('root');

if (!root) throw new Error('Missing root element.');

createRoot(root).render(
  <FluentProvider theme={webLightTheme}>
    {isLocalDemo
      ? <ExpenseApp initialReport={parseExpenseReport(demoFixture)} />
      : <HostExpenseApp />}
  </FluentProvider>
);
