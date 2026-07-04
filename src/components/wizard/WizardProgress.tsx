/**
 * M-31 — מחוון התקדמות האשף: "שלב X מתוך Y" + נקודות ויזואליות.
 * ה-aria-live יושב על הרכיב האב (AddPage) ולא כאן, כדי שהודעה אחת תכריז גם על
 * מספר השלב וגם על כותרת השלב החדש (חוויית קורא-מסך רציפה יותר מהכרזות כפולות).
 */
export interface WizardProgressProps {
  /** מיקום השלב הנוכחי בזרימה המוצגת למשתמש (1-based). */
  currentPosition: number;
  /** מספר השלבים הכולל בזרימה הנוכחית (משתנה בין הכנסה/הוצאה). */
  totalSteps: number;
}

export function WizardProgress({ currentPosition, totalSteps }: WizardProgressProps) {
  const dots = Array.from({ length: totalSteps }, (_, index) => index + 1);

  return (
    <div className="wizard-progress">
      <p className="wizard-progress__text">
        שלב {currentPosition} מתוך {totalSteps}
      </p>
      <div className="wizard-progress__dots" aria-hidden="true">
        {dots.map((dot) => (
          <span
            key={dot}
            className={[
              'wizard-progress__dot',
              dot === currentPosition ? 'wizard-progress__dot--current' : '',
              dot < currentPosition ? 'wizard-progress__dot--done' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          />
        ))}
      </div>
    </div>
  );
}
