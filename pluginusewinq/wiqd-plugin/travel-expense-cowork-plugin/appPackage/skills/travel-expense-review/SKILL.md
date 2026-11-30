---
name: travel-expense-review
description: |
  Helps Cowork prepare a business travel expense report from receipts and open an
  editable review dashboard. Use when the user wants to record, prepare, review,
  or submit travel expenses. Do not use for general expense policy questions or
  for a real approval, save, payment, or reimbursement action.
license: MIT
metadata:
  author: Travel Expense Copilot PoC
  version: "0.1"
---

# Travel Expense Review

## Purpose

Turn receipts that Cowork can actually access into a normalized draft and call the
`ShowExpenseReport` tool dynamically discovered from the deployed SharePoint
SPFx solution. The tool opens a Copilot UX component hosted from the SharePoint
App Catalog. The final dashboard action is a simulation only.

## Required workflow

1. When the user asks to register trip expenses, look for relevant receipts only
   in sources and files that the current Cowork context genuinely exposes.
2. If the user asks you to check email, search only the user's accessible email
   and scope the search to the most recent week unless they specify another period.
3. If no accessible receipt exists, ask the user to attach PDF, JPG, JPEG, PNG,
   or XML files. Never claim that an inaccessible attachment was processed.
4. Read each accessible document. Extract only values visible in that document:
   merchant, date, description, subtotal, tax, total, currency, and source file.
5. Classify the expense as exactly one of:
   `accommodation`, `transportation`, `meals`, or `other`.
6. Record ambiguity or a missing field in the expense `warnings` array and use
   `null` instead of inventing a value. Never infer a currency as USD.
7. Distinguish subtotal, tax, and total. Do not replace the declared total with
   a calculated subtotal-plus-tax value.
8. Build one report and at least one expense using
   `references/expense-contract.md`.
9. Invoke `ShowExpenseReport`. Do not create a different tool or a real submit
   endpoint.
10. Tell the user that edits live only in the widget and that Submit is a
    demonstration with no persistence, approval, payment, or reimbursement.

## Honest fallback

If Cowork does not expose receipt contents to you, say so explicitly. Offer either:

- manual entry in the expense dashboard after the user supplies field values; or
- the clearly labeled synthetic demonstration fixture for UI rehearsal.

Never describe synthetic fixture values as extracted receipts.

## Tool descriptions

Use `ShowExpenseReport` when a normalized report with at least one expense is
available. Do not use it for policy questions, missing receipts, or a request
that only asks whether expenses can be handled.

## Additional resources

Read `references/expense-contract.md` before constructing the tool payload.