import { KIND_LABELS, PAYMENT_LABELS, WORK_TYPE_LABELS, formatHebrewDate, formatILS } from '../../lib';
import type { Transaction } from '../../lib';
import { Button, Card } from '../ds';

export interface TransactionItemProps {
  transaction: Transaction;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

/** Pencil icon (edit action). Decorative — the button carries the Hebrew label. */
function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" width="18" height="18">
      <path
        d="M4 20h4l10.5-10.5a1.5 1.5 0 0 0 0-2.12l-1.88-1.88a1.5 1.5 0 0 0-2.12 0L4 16v4z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13.5 6.5l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Trash icon (delete action). Decorative — the button carries the Hebrew label. */
function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" width="18" height="18">
      <path
        d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Builds a full-sentence Hebrew accessible name summarizing the transaction for AT users. */
function buildAriaLabel(transaction: Transaction): string {
  const amount = Number(transaction.amount);
  const kindLabel = KIND_LABELS[transaction.kind];
  const dateLabel = formatHebrewDate(transaction.occurred_on);
  const paymentLabel = PAYMENT_LABELS[transaction.payment_method];
  const parts = [`${kindLabel} ${formatILS(amount)}`, dateLabel, paymentLabel];

  if (transaction.kind === 'income' && transaction.work_type) {
    parts.push(WORK_TYPE_LABELS[transaction.work_type]);
  }

  if (transaction.description) {
    parts.push(transaction.description);
  }

  return parts.join(', ');
}

/**
 * Single transaction row rendered as a Card inside the history list. Shows a
 * kind badge, prominent signed amount, date, payment method, optional work
 * type (income only), a truncated description, and edit/delete actions.
 */
export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const amount = Number(transaction.amount);
  const isIncome = transaction.kind === 'income';
  const signedAmount = `${isIncome ? '+' : '−'} ${formatILS(amount)}`;

  return (
    <li className="history-item">
      <Card padding="md" className="history-item__card" aria-label={buildAriaLabel(transaction)}>
        <div className="history-item__top">
          <span
            className={[
              'history-item__badge',
              isIncome ? 'history-item__badge--income' : 'history-item__badge--expense',
            ].join(' ')}
          >
            {KIND_LABELS[transaction.kind]}
          </span>
          <span
            className={[
              'history-item__amount',
              isIncome ? 'history-item__amount--income' : 'history-item__amount--expense',
            ].join(' ')}
          >
            {signedAmount}
          </span>
        </div>

        <div className="history-item__meta">
          <span className="history-item__date">{formatHebrewDate(transaction.occurred_on)}</span>
          <span className="history-item__dot" aria-hidden="true">
            ·
          </span>
          <span className="history-item__payment">{PAYMENT_LABELS[transaction.payment_method]}</span>
          {isIncome && transaction.work_type ? (
            <>
              <span className="history-item__dot" aria-hidden="true">
                ·
              </span>
              <span className="history-item__work-type">{WORK_TYPE_LABELS[transaction.work_type]}</span>
            </>
          ) : null}
        </div>

        {transaction.description ? (
          <p className="history-item__description">{transaction.description}</p>
        ) : null}

        <div className="history-item__actions">
          <Button variant="ghost" size="md" onClick={() => onEdit(transaction)}>
            <EditIcon />
            <span>עריכה</span>
          </Button>
          <Button
            variant="ghost"
            size="md"
            className="history-item__delete-btn"
            onClick={() => onDelete(transaction)}
          >
            <TrashIcon />
            <span>מחיקה</span>
          </Button>
        </div>
      </Card>
    </li>
  );
}
