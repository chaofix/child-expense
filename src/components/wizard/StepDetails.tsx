/**
 * M-31 — שלב 2: סכום + תאריך + תיאור (אופציונלי). שלושה שדות באותו שלב כי הם
 * קלט חופשי (הקלדה) ולא בחירה מרשימה — איחודם חוסך הקלקות מבלי לפגוע בעיקרון
 * "החלטה אחת לשלב" (ראו הערת ה-PRD §7.3 המקורית: "Amount + Date (+ optional Description)").
 */
import { useId, type RefObject } from 'react';
import { Field, TextArea } from '../ds';

const DESCRIPTION_MAX_LENGTH = 200;

export interface StepDetailsProps {
  amount: string;
  occurredOn: string;
  description: string;
  amountError: string | null;
  dateError: string | null;
  onAmountChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  headingRef: RefObject<HTMLHeadingElement>;
}

export function StepDetails({
  amount,
  occurredOn,
  description,
  amountError,
  dateError,
  onAmountChange,
  onDateChange,
  onDescriptionChange,
  headingRef,
}: StepDetailsProps) {
  const remainingCharsId = useId();
  const remaining = DESCRIPTION_MAX_LENGTH - description.length;

  return (
    <div className="wizard-step">
      <h2 className="wizard-step__heading" tabIndex={-1} ref={headingRef}>
        כמה ומתי?
      </h2>
      <p className="wizard-step__subtitle">הזן/י את הסכום, תאריך הביצוע, ותיאור קצר אם תרצה/י.</p>

      <Field
        label='סכום בש"ח'
        inputMode="decimal"
        dir="ltr"
        className="wizard-amount-input"
        autoComplete="off"
        placeholder="0"
        value={amount}
        error={amountError ?? undefined}
        onChange={(event) => onAmountChange(event.target.value)}
      />

      <Field
        label="תאריך"
        type="date"
        value={occurredOn}
        error={dateError ?? undefined}
        onChange={(event) => onDateChange(event.target.value)}
      />

      <TextArea
        label="תיאור (לא חובה)"
        maxLength={DESCRIPTION_MAX_LENGTH}
        value={description}
        aria-describedby={remainingCharsId}
        onChange={(event) => onDescriptionChange(event.target.value)}
      />
      <p id={remainingCharsId} className="wizard-char-count" aria-live="polite">
        {remaining} תווים נותרו
      </p>
    </div>
  );
}
