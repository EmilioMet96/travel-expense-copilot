import { categoryLabels, type Expense, type ExpenseCategory } from './expenseTypes';

export interface CurrencyTotal {
  currency: string;
  amount: string;
  display: string;
}

export interface CategoryTotal extends CurrencyTotal {
  category: ExpenseCategory;
  label: string;
}

interface DecimalParts {
  digits: string;
  scale: number;
}

function parseDecimal(value: string): DecimalParts {
  const pieces = value.split('.');
  const fraction = pieces[1] || '';
  return {
    digits: `${pieces[0]}${fraction}`.replace(/^0+(?=\d)/, '') || '0',
    scale: fraction.length
  };
}

function addIntegerStrings(left: string, right: string): string {
  let leftIndex = left.length - 1;
  let rightIndex = right.length - 1;
  let carry = 0;
  let result = '';

  while (leftIndex >= 0 || rightIndex >= 0 || carry > 0) {
    const leftDigit = leftIndex >= 0 ? Number(left.charAt(leftIndex)) : 0;
    const rightDigit = rightIndex >= 0 ? Number(right.charAt(rightIndex)) : 0;
    const total = leftDigit + rightDigit + carry;
    result = String(total % 10) + result;
    carry = Math.floor(total / 10);
    leftIndex -= 1;
    rightIndex -= 1;
  }

  return result.replace(/^0+(?=\d)/, '') || '0';
}

export function sumDecimals(values: string[]): string {
  if (values.length === 0) return '0';

  const parts = values.map(parseDecimal);
  const scale = parts.reduce((current, part) => Math.max(current, part.scale), 0);
  const totalDigits = parts.reduce((total, part) => {
    const scaled = part.digits + '0'.repeat(scale - part.scale);
    return addIntegerStrings(total, scaled);
  }, '0');
  const padded = totalDigits.length <= scale
    ? '0'.repeat(scale - totalDigits.length + 1) + totalDigits
    : totalDigits;

  if (scale === 0) return padded;
  return `${padded.slice(0, -scale)}.${padded.slice(-scale)}`;
}

export function formatMoney(amount: string, currency: string): string {
  const value = Number(amount);
  if (!Number.isFinite(value)) return `${amount} ${currency}`;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: Math.max(2, (amount.split('.')[1] || '').length)
  }).format(value);
}

export function totalsByCurrency(expenses: Expense[]): CurrencyTotal[] {
  const grouped = new Map<string, string[]>();
  for (let index = 0; index < expenses.length; index += 1) {
    const expense = expenses[index];
    if (!expense.total || !expense.currency) continue;
    grouped.set(expense.currency, (grouped.get(expense.currency) || []).concat(expense.total));
  }

  return Array.from(grouped.entries())
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map(([currency, amounts]) => {
      const amount = sumDecimals(amounts);
      return { currency, amount, display: formatMoney(amount, currency) };
    });
}

export function totalsByCategory(expenses: Expense[]): CategoryTotal[] {
  const grouped = new Map<string, { category: ExpenseCategory; amounts: string[] }>();
  for (let index = 0; index < expenses.length; index += 1) {
    const expense = expenses[index];
    if (!expense.total || !expense.currency) continue;
    const key = `${expense.category}:${expense.currency}`;
    const current = grouped.get(key);
    grouped.set(key, {
      category: expense.category,
      amounts: current ? current.amounts.concat(expense.total) : [expense.total]
    });
  }

  return Array.from(grouped.entries())
    .map(([key, group]) => {
      const currency = key.slice(key.indexOf(':') + 1);
      const amount = sumDecimals(group.amounts);
      return {
        category: group.category,
        label: categoryLabels[group.category],
        currency,
        amount,
        display: formatMoney(amount, currency)
      };
    })
    .sort((left, right) =>
      left.label.localeCompare(right.label) || left.currency.localeCompare(right.currency)
    );
}
