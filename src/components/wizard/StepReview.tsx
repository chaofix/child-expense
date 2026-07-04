/**
 * M-31 — שלב סיום: סיכום כל השדות שהוזנו + כפתור שמירה. כל שורת סיכום ניתנת ללחיצה
 * וקופצת ישירות לשלב הרלוונטי לעריכה (עדיף על "כפתור עריכה" נפרד — פחות רעש חזותי).
 */
import type { RefObject } from 'react';
import { Button } from '../ds';
import {
  formatHebrewDate,
  formatILS,
  KIND_LABELS,
  PAYMENT_LABELS,
  WORK_TYPE_LABELS,
  type PaymentMethod,
  type TransactionKind,
  type WorkType,
} from '../../lib';
import type { WizardStepId } from './types';

export interface StepReviewProps {
  kind: TransactionKind;
  amount: number;
  occurredOn: string;
  description: string;
  paymentMethod: PaymentMethod;
  workType: WorkType | null;
  saving: boolean;
  saveError: string | null;
  onEditStep: (step: WizardStepId) => void;
  onSave: () => void;
  headingRef: RefObject<HTMLHeadingElement>;
}

interface SummaryRow {
  label: string;
  value: string;
  step: WizardStepId;
}

export function StepReview({
  kind,
  amount,
  occurredOn,
  description,
  paymentMethod,
  workType,
  saving,
  saveError,
  onEditStep,
  onSave,
  headingRef,
}: StepReviewProps) {
  const rows: SummaryRow[] = [
    { label: 'סוג תנועה', value: KIND_LABELS[kind], step: 'kind' },
    { label: 'סכום', value: formatILS(amount), step: 'details' },
    { label: 'תאריך', value: formatHebrewDate(occurredOn), step: 'details' },
    { label: 'אמצעי תשלום', value: PAYMENT_LABELS[paymentMethod], step: 'payment' },
  ];

  if (workType) {
    rows.push({ label: 'סוג עבודה', value: WORK_TYPE_LABELS[workType], step: 'work-type' });
  }

  rows.push({
    label: 'תיאור',
    value: description.trim() ? description.trim() : 'ללא תיאור',
    step: 'details',
  });

  return (
    <div className="wizard-step">
      <h2 className="wizard-step__heading" tabIndex={-1} ref={headingRef}>
        סקירה לפני שמירה
      </h2>
      <p className="wizard-step__subtitle">בדוק/י שהכול נכון. אפשר ללחוץ על כל שורה כדי לערוך אותה.</p>

      <ul className="wizard-review-list">
        {rows.map((row) => (
          <li key={row.label}>
            <button
              type="button"
              className="wizard-review-row"
              onClick={() => onEditStep(row.step)}
              disabled={saving}
            >
              <span className="wizard-review-row__label">{row.label}</span>
              <span className="wizard-review-row__value">{row.value}</span>
              <span className="wizard-review-row__edit-hint" aria-hidden="true">
                עריכה
              </span>
            </button>
          </li>
        ))}
      </ul>

      {saveError ? (
        <p className="wizard-save-error" role="alert">
          <span className="wizard-save-error__prefix">שגיאה: </span>
          {saveError}
        </p>
      ) : null}

      <Button variant="primary" size="lg" className="wizard-save-btn" loading={saving} onClick={onSave}>
        שמירה
      </Button>
    </div>
  );
}
