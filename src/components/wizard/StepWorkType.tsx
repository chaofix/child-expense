/**
 * M-31 — שלב 3a (הכנסה בלבד): סוג עבודה — עבודה קבועה / עבודה מזדמנת. מתקדם אוטומטית.
 */
import type { RefObject } from 'react';
import { WORK_TYPE_LABELS, type WorkType } from '../../lib';
import { OptionButton } from './OptionButton';
import { WizardOptionGroup } from './WizardOptionGroup';

export interface StepWorkTypeProps {
  value: WorkType | null;
  onSelect: (workType: WorkType) => void;
  headingRef: RefObject<HTMLHeadingElement>;
}

const WORK_TYPES: WorkType[] = ['regular', 'casual'];

export function StepWorkType({ value, onSelect, headingRef }: StepWorkTypeProps) {
  return (
    <div className="wizard-step">
      <h2 className="wizard-step__heading" tabIndex={-1} ref={headingRef}>
        איזה סוג עבודה?
      </h2>
      <p className="wizard-step__subtitle">שדה זה עוזר לנתח את מקורות ההכנסה שלך לאורך זמן.</p>

      <WizardOptionGroup label="סוג עבודה" className="wizard-option-group--stacked">
        {WORK_TYPES.map((workType) => (
          <OptionButton
            key={workType}
            selected={value === workType}
            label={WORK_TYPE_LABELS[workType]}
            onClick={() => onSelect(workType)}
          />
        ))}
      </WizardOptionGroup>
    </div>
  );
}
