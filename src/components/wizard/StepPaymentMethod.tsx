/**
 * M-31 — שלב 3: אמצעי תשלום. רשימת הכפתורים תלויה בסוג התנועה (PAYMENT_METHODS_BY_KIND),
 * מתקדם אוטומטית בלחיצה.
 */
import type { RefObject } from 'react';
import { PAYMENT_LABELS, PAYMENT_METHODS_BY_KIND, type PaymentMethod, type TransactionKind } from '../../lib';
import { OptionButton } from './OptionButton';
import { WizardOptionGroup } from './WizardOptionGroup';

export interface StepPaymentMethodProps {
  kind: TransactionKind;
  value: PaymentMethod | null;
  onSelect: (method: PaymentMethod) => void;
  headingRef: RefObject<HTMLHeadingElement>;
}

export function StepPaymentMethod({ kind, value, onSelect, headingRef }: StepPaymentMethodProps) {
  const options = PAYMENT_METHODS_BY_KIND[kind];

  return (
    <div className="wizard-step">
      <h2 className="wizard-step__heading" tabIndex={-1} ref={headingRef}>
        באיזה אמצעי תשלום?
      </h2>
      <p className="wizard-step__subtitle">בחר/י את האמצעי המתאים לתנועה הזו.</p>

      <WizardOptionGroup label="אמצעי תשלום" className="wizard-option-group--grid">
        {options.map((method) => (
          <OptionButton
            key={method}
            selected={value === method}
            label={PAYMENT_LABELS[method]}
            onClick={() => onSelect(method)}
          />
        ))}
      </WizardOptionGroup>
    </div>
  );
}
