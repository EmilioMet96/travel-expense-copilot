import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Input,
  Textarea
} from '@fluentui/react-components';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { expenseCategories, type Expense, type ExpenseCategory } from '../../../../shared/expenseTypes';

interface Props {
  expense: Expense | null;
  onClose: () => void;
  onSave: (expense: Expense) => void;
}

export function ExpenseEditor({ expense, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<Expense | null>(expense);

  useEffect(() => setDraft(expense), [expense]);

  const update = <Key extends keyof Expense>(key: Key, value: Expense[Key]): void => {
    setDraft((current) => current ? { ...current, [key]: value } : current);
  };

  return (
    <Dialog open={Boolean(expense)} onOpenChange={(_, data) => !data.open && onClose()}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>Edit expense</DialogTitle>
          <DialogContent>
            {draft && (
              <div className="editor-grid">
                <Field label="Merchant">
                  <Input
                    aria-label="Merchant"
                    value={draft.merchant ?? ''}
                    onChange={(_, data) => update('merchant', data.value || null)}
                  />
                </Field>
                <Field label="Date">
                  <Input
                    aria-label="Date"
                    type="date"
                    value={draft.date ?? ''}
                    onChange={(_, data) => update('date', data.value || null)}
                  />
                </Field>
                <Field label="Category">
                  <select
                    aria-label="Category"
                    className="fui-Input__input"
                    value={draft.category}
                    onChange={(event) => update('category', event.target.value as ExpenseCategory)}
                  >
                    {expenseCategories.map((category) => (
                      <option key={category} value={category}>
                        {category[0].toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Currency (ISO 4217)">
                  <Input
                    aria-label="Currency"
                    maxLength={3}
                    value={draft.currency ?? ''}
                    onChange={(_, data) => update('currency', data.value.toUpperCase() || null)}
                  />
                </Field>
                <Field label="Subtotal">
                  <Input
                    aria-label="Subtotal"
                    inputMode="decimal"
                    value={draft.subtotal ?? ''}
                    onChange={(_, data) => update('subtotal', data.value || null)}
                  />
                </Field>
                <Field label="Tax">
                  <Input
                    aria-label="Tax"
                    inputMode="decimal"
                    value={draft.tax ?? ''}
                    onChange={(_, data) => update('tax', data.value || null)}
                  />
                </Field>
                <Field label="Total">
                  <Input
                    aria-label="Total"
                    inputMode="decimal"
                    value={draft.total ?? ''}
                    onChange={(_, data) => update('total', data.value || null)}
                  />
                </Field>
                <Field label="Source file">
                  <Input
                    aria-label="Source file"
                    value={draft.sourceFileName ?? ''}
                    placeholder="Preview unavailable"
                    onChange={(_, data) => update('sourceFileName', data.value || null)}
                  />
                </Field>
                <div className="field full">
                  <label>Description</label>
                  <Textarea
                    aria-label="Description"
                    value={draft.description ?? ''}
                    onChange={(_, data) => update('description', data.value || null)}
                  />
                </div>
                {draft.warnings.length > 0 && (
                  <div className="notice full" role="status">
                    <strong>Review required</strong>
                    {draft.warnings.map((warning) => <span key={warning}>{warning}</span>)}
                  </div>
                )}
                <p className="muted full">
                  {draft.sourceReference ? 'Source reference provided by the host.' : 'Preview unavailable.'}
                </p>
              </div>
            )}
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={onClose}>Cancel</Button>
            <Button
              appearance="primary"
              disabled={!draft}
              onClick={() => draft && onSave(draft)}
            >
              Save expense
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  );
}
