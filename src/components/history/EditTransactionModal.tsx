import { useEffect, useState, type FormEvent } from 'react';
import {
  PAYMENT_LABELS,
  PAYMENT_METHODS_BY_KIND,
  WORK_TYPE_LABELS,
  updateTransaction,
  type PaymentMethod,
  type Transaction,
  type WorkType,
} from '../../lib';
import { Button, Field, Modal, Segmented, TextArea } from '../ds';

export interface EditTransactionModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onSaved: (updated: Transaction) => void;
  onError: (message: string) => void;
}

const MAX_AMOUNT = 9999999999.99;
const WORK_TYPE_OPTIONS: { value: WorkType; label: string }[] = [
  { value: 'regular', label: WORK_TYPE_LABELS.regular },
  { value: 'casual', label: WORK_TYPE_LABELS.casual },
];

interface FormState {
  amount: string;
  occurred_on: string;
  description: string;
  payment_method: PaymentMethod;
  work_type: WorkType;
}

function buildInitialState(transaction: Transaction): FormState {
  return {
    amount: String(Number(transaction.amount)),
    occurred_on: transaction.occurred_on,
    description: transaction.description ?? '',
    payment_method: transaction.payment_method,
    work_type: transaction.work_type ?? 'regular',
  };
}

/** Mirrors the up-to-2-decimal-places rule enforced by the numeric(12,2) DB column. */
function hasAtMostTwoDecimals(value: string): boolean {
  const decimalPart = value.split('.')[1];
  return decimalPart === undefined || decimalPart.length <= 2;
}

/**
 * Client-side validation mirroring src/lib/validation.ts's validateTransactionUpdate,
 * adapted to work against the raw string form state before it is parsed into a patch.
 * Returns a map of field name -> Hebrew error message (only for invalid fields).
 */
function validateForm(form: FormState, kind: Transaction['kind']): Partial<Record<keyof FormState, string>> {
  const errors: Partial<Record<keyof FormState, string>> = {};

  const amountNumber = Number(form.amount);
  if (form.amount.trim() === '' || Number.isNaN(amountNumber) || !Number.isFinite(amountNumber)) {
    errors.amount = 'יש להזין סכום תקין.';
  } else if (amountNumber <= 0) {
    errors.amount = 'הסכום חייב להיות גדול מ-0.';
  } else if (amountNumber > MAX_AMOUNT) {
    errors.amount = 'הסכום גדול מדי.';
  } else if (!hasAtMostTwoDecimals(form.amount)) {
    errors.amount = 'יש להזין עד שתי ספרות אחרי הנקודה.';
  }

  if (!form.occurred_on) {
    errors.occurred_on = 'יש להזין תאריך תקין.';
  } else {
    const [year, month, day] = form.occurred_on.split('-').map(Number);
    const date = new Date(year, (month || 1) - 1, day || 1);
    const isValid =
      date.getFullYear() === year && date.getMonth() === (month || 1) - 1 && date.getDate() === day;
    if (!isValid) {
      errors.occurred_on = 'יש להזין תאריך תקין.';
    }
  }

  const allowedPaymentMethods = PAYMENT_METHODS_BY_KIND[kind];
  if (!allowedPaymentMethods.includes(form.payment_method)) {
    errors.payment_method = 'אמצעי התשלום שנבחר אינו תואם לסוג התנועה.';
  }

  return errors;
}

/**
 * Edit-transaction modal: amount / date / description / payment method
 * (options limited by the transaction's own kind) / work type (income only).
 * Validates client-side before calling updateTransaction; on success reports
 * the fresh row back via onSaved (caller replaces it in the local list) and
 * shows a success toast; on failure reports the error and keeps the modal open.
 */
export function EditTransactionModal({ transaction, onClose, onSaved, onError }: EditTransactionModalProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (transaction) {
      setForm(buildInitialState(transaction));
      setErrors({});
      setSaving(false);
    } else {
      setForm(null);
    }
  }, [transaction]);

  const isOpen = Boolean(transaction && form);
  const kind = transaction?.kind ?? 'expense';
  const paymentOptions = PAYMENT_METHODS_BY_KIND[kind].map((method) => ({
    value: method,
    label: PAYMENT_LABELS[method],
  }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || !transaction) return;

    const validationErrors = validateForm(form, kind);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSaving(true);
    const result = await updateTransaction(transaction.id, {
      amount: Number(form.amount),
      occurred_on: form.occurred_on,
      description: form.description.trim() === '' ? null : form.description.trim(),
      payment_method: form.payment_method,
      work_type: kind === 'income' ? form.work_type : null,
    });
    setSaving(false);

    if (!result.ok) {
      onError(result.error);
      return;
    }

    onSaved(result.data);
  }

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="עריכת תנועה"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            ביטול
          </Button>
          <Button variant="primary" type="submit" form="history-edit-form" loading={saving}>
            שמירה
          </Button>
        </>
      }
    >
      {form ? (
        <form id="history-edit-form" className="history-edit-form" onSubmit={(event) => void handleSubmit(event)}>
          <Field
            label="סכום"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            value={form.amount}
            error={errors.amount}
            onChange={(event) => setForm({ ...form, amount: event.target.value })}
            required
            autoComplete="off"
          />

          <Field
            label="תאריך"
            type="date"
            value={form.occurred_on}
            error={errors.occurred_on}
            onChange={(event) => setForm({ ...form, occurred_on: event.target.value })}
            required
          />

          <TextArea
            label="תיאור"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            rows={3}
          />

          <div className="history-edit-form__segmented-field">
            <span className="history-edit-form__segmented-label">אמצעי תשלום</span>
            <Segmented
              label="אמצעי תשלום"
              value={form.payment_method}
              onChange={(value) => setForm({ ...form, payment_method: value as PaymentMethod })}
              options={paymentOptions}
            />
            {errors.payment_method ? (
              <p className="history-edit-form__segmented-error">
                <span className="ds-field__error-prefix">שגיאה: </span>
                {errors.payment_method}
              </p>
            ) : null}
          </div>

          {kind === 'income' ? (
            <div className="history-edit-form__segmented-field">
              <span className="history-edit-form__segmented-label">סוג עבודה</span>
              <Segmented
                label="סוג עבודה"
                value={form.work_type}
                onChange={(value) => setForm({ ...form, work_type: value as WorkType })}
                options={WORK_TYPE_OPTIONS}
              />
            </div>
          ) : null}
        </form>
      ) : null}
    </Modal>
  );
}
