/**
 * M-31 — כפתור בחירה גדול לשלבי "בחירה יחידה" באשף (סוג תנועה / אמצעי תשלום / סוג עבודה).
 * מרונדר כ-role="radio" בתוך radiogroup שמנוהל על ידי הרכיב האב (WizardOptionGroup),
 * כדי לקבל סמנטיקת "בחירה יחידה מתוך קבוצה" תקנית לטכנולוגיה מסייעת.
 */
import { forwardRef, type ButtonHTMLAttributes } from 'react';

export type OptionAccent = 'neutral' | 'success' | 'danger';

export interface OptionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected: boolean;
  accent?: OptionAccent;
  label: string;
  hint?: string;
}

export const OptionButton = forwardRef<HTMLButtonElement, OptionButtonProps>(function OptionButton(
  { selected, accent = 'neutral', label, hint, className, ...rest },
  ref,
) {
  const classNames = [
    'wizard-option',
    `wizard-option--${accent}`,
    selected ? 'wizard-option--selected' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      className={classNames}
      {...rest}
    >
      <span className="wizard-option__label">{label}</span>
      {hint ? <span className="wizard-option__hint">{hint}</span> : null}
    </button>
  );
});
