import { useState } from 'react';
import { deleteTransaction, formatHebrewDate, formatILS, type Transaction } from '../../lib';
import { Button, Modal } from '../ds';

export interface DeleteConfirmModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onDeleted: (id: string) => void;
  onError: (message: string) => void;
}

/**
 * Confirmation modal for deleting a transaction. Shows a short summary
 * (amount + date) so the user can verify they picked the right row before
 * confirming. On success removes the row from the caller's list and shows a
 * success toast; on failure reports the error and keeps the modal open.
 */
export function DeleteConfirmModal({ transaction, onClose, onDeleted, onError }: DeleteConfirmModalProps) {
  const [deleting, setDeleting] = useState(false);

  async function handleConfirm() {
    if (!transaction) return;

    setDeleting(true);
    const result = await deleteTransaction(transaction.id);
    setDeleting(false);

    if (!result.ok) {
      onError(result.error);
      return;
    }

    onDeleted(transaction.id);
  }

  return (
    <Modal
      open={Boolean(transaction)}
      onClose={onClose}
      title="למחוק את התנועה?"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={deleting}>
            ביטול
          </Button>
          <Button variant="danger" onClick={() => void handleConfirm()} loading={deleting}>
            מחיקה
          </Button>
        </>
      }
    >
      {transaction ? (
        <p className="history-delete-modal__summary">
          {formatILS(Number(transaction.amount))} · {formatHebrewDate(transaction.occurred_on)}
        </p>
      ) : null}
    </Modal>
  );
}
