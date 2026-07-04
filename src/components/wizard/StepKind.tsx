/**
 * M-31 — שלב 1: בחירת סוג התנועה (הכנסה/הוצאה). שני כפתורים גדולים, מתקדם אוטומטית
 * בלחיצה (auto-advance) — אין צורך בכפתור "הבא" נפרד לשלב חד-ערכי כזה.
 */
import type { RefObject } from 'react';
import type { TransactionKind } from '../../lib';
import { OptionButton } from './OptionButton';
import { WizardOptionGroup } from './WizardOptionGroup';

export interface StepKindProps {
  value: TransactionKind | null;
  onSelect: (kind: TransactionKind) => void;
  headingRef: RefObject<HTMLHeadingElement>;
}

export function StepKind({ value, onSelect, headingRef }: StepKindProps) {
  return (
    <div className="wizard-step">
      <h2 className="wizard-step__heading" tabIndex={-1} ref={headingRef}>
        איזו תנועה תרצה להוסיף?
      </h2>
      <p className="wizard-step__subtitle">בחר/י אם מדובר בכסף שנכנס או כסף שיצא.</p>

      <WizardOptionGroup label="סוג התנועה" className="wizard-option-group--stacked">
        <OptionButton
          accent="success"
          selected={value === 'income'}
          label="הכנסה"
          hint="כסף שקיבלת"
          className="wizard-option--kind"
          onClick={() => onSelect('income')}
        />
        <OptionButton
          accent="danger"
          selected={value === 'expense'}
          label="הוצאה"
          hint="כסף שהוצאת"
          className="wizard-option--kind"
          onClick={() => onSelect('expense')}
        />
      </WizardOptionGroup>
    </div>
  );
}
