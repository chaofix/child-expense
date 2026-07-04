/**
 * M-31 — עוטף role="radiogroup" עבור קבוצת OptionButton (סוג תנועה / אמצעי תשלום / סוג עבודה).
 * מספק ניווט מקלדת בין האפשרויות (חצים/Home/End) בהתאם לכיוון המסמך הנוכחי,
 * באותה גישה כמו ds/Segmented — roving tabindex בין ילדים בעלי role="radio".
 */
import { useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface WizardOptionGroupProps {
  /** שם נגיש לקבוצה (מוצג בעברית, לרוב legend חזותי + aria-label זהה). */
  label: string;
  children: ReactNode;
  className?: string;
}

export function WizardOptionGroup({ label, children, className }: WizardOptionGroupProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    if (!buttons || buttons.length === 0) return;

    const items = Array.from(buttons);
    const currentIndex = items.findIndex((item) => item === document.activeElement);
    if (currentIndex === -1) return;

    const isRtl = document.documentElement.dir === 'rtl';
    const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const backwardKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let nextIndex: number | null = null;
    if (event.key === forwardKey || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % items.length;
    } else if (event.key === backwardKey || event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + items.length) % items.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = items.length - 1;
    }

    if (nextIndex === null) return;

    event.preventDefault();
    items[nextIndex].focus();
    items[nextIndex].click();
  }

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label={label}
      className={['wizard-option-group', className].filter(Boolean).join(' ')}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}
