import { categoryLabels, type Expense, type ExpenseCategory } from './expenseTypes.js';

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
  units: bigint;
  scale: number;
}

function parseDecimal(value: string): DecimalParts {
  const [whole, fraction = ''] = value.split('.');
  return {
    units: BigInt(`${whole}${fraction}`),
    scale: fraction.length
  };
}

export function sumDecimals(values: string[]): string {
  const parts = values.map(parseDecimal);
  const scale = parts.reduce((current, part) => Math.max(current, part.scale), 0);
  const total = parts.reduce(
    (sum, part) => sum + part.units * 10n ** BigInt(scale - part.scale),
    0n
  );
  const digits = total.toString().padStart(scale + 1, '0');
  if (scale === 0) return digits;
  return `${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
}

export function formatMoney(amount: string, currency: string): string {
  const value = Number(amount);
  if (!Number.isFinite(value)) return `${amount} ${currency}`;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: Math.max(2, (amount.split('.')[1] ?? '').length)
  }).format(value);
}

export function totalsByCurrency(expenses: Expense[]): CurrencyTotal[] {
  const grouped = new Map<string, string[]>();
  for (const expense of expenses) {
    if (!expense.total || !expense.currency) continue;
    grouped.set(expense.currency, [...(grouped.get(expense.currency) ?? []), expense.total]);
  }

  return [...grouped.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([currency, amounts]) => {
      const amount = sumDecimals(amounts);
      return { currency, amount, display: formatMoney(amount, currency) };
    });
}

export function totalsByCategory(expenses: Expense[]): CategoryTotal[] {
  const grouped = new Map<string, { category: ExpenseCategory; amounts: string[] }>();
  for (const expense of expenses) {
    if (!expense.total || !expense.currency) continue;
    const key = `${expense.category}:${expense.currency}`;
    const current = grouped.get(key);
    grouped.set(key, {
      category: expense.category,
      amounts: [...(current?.amounts ?? []), expense.total]
    });
  }

  return [...grouped.entries()]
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
    .sort((left, right) => left.label.localeCompare(right.label) || left.currency.localeCompare(right.currency));
}
