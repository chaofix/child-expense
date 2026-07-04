/**
 * M-31 — מסך הוספת תנועה (מסלול /add): אשף מודרך, החלטה אחת לשלב (PRD §7.3, זרימה
 * מורחבת לפי החלטת OQ-1).
 *
 * זרימת השלבים:
 *   1. kind       — סוג תנועה (הכנסה/הוצאה), מתקדם אוטומטית.
 *   2. details    — סכום + תאריך + תיאור (אופציונלי).
 *   3. payment    — אמצעי תשלום (תלוי בסוג), מתקדם אוטומטית.
 *   3a. work-type — סוג עבודה (הכנסה בלבד), מתקדם אוטומטית.
 *   4. review     — סיכום + שמירה.
 *
 * מצב הטופס (WizardData) הוא אובייקט יחיד שנשמר לכל אורך החיים של הרכיב, כך
 * ש"חזרה"/"קדימה" בין שלבים לעולם לא מאבדות נתונים שכבר הוזנו. ה-URL עצמו
 * (/add) לא משתנה בין שלבים — זהו אשף בתוך מסך יחיד, לא ניתובים נפרדים.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/ds';
import { useToast } from '../components/ds/Toast';
import { StepDetails } from '../components/wizard/StepDetails';
import { StepKind } from '../components/wizard/StepKind';
import { StepPaymentMethod } from '../components/wizard/StepPaymentMethod';
import { StepReview } from '../components/wizard/StepReview';
import { StepWorkType } from '../components/wizard/StepWorkType';
import { createInitialWizardData, type WizardData, type WizardStepId } from '../components/wizard/types';
import { WizardProgress } from '../components/wizard/WizardProgress';
import {
  addTransaction,
  PAYMENT_METHODS_BY_KIND,
  toISODate,
  validateTransactionInput,
  type PaymentMethod,
  type TransactionKind,
} from '../lib';
import '../styles/wizard.css';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** בודק שמחרוזת ISO (YYYY-MM-DD) מייצגת תאריך קלנדרי אמיתי (תואם src/lib/validation.ts). */
function isValidISODate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  if (month < 1 || month > 12) return false;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

/** לכל היותר שתי ספרות אחרי הנקודה העשרונית (תואם לעמודת numeric(12,2) במסד הנתונים). */
function hasAtMostTwoDecimals(value: string): boolean {
  const decimalPart = value.split('.')[1];
  return decimalPart === undefined || decimalPart.length <= 2;
}

/** מוודא את שדה הסכום כמחרוזת גולמית מהקלט, ומחזיר הודעת שגיאה בעברית או null. */
function validateAmountInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return 'יש להזין סכום.';
  }
  const value = Number(trimmed);
  if (Number.isNaN(value) || !Number.isFinite(value)) {
    return 'יש להזין סכום תקין.';
  }
  if (value <= 0) {
    return 'הסכום חייב להיות גדול מ-0.';
  }
  if (!hasAtMostTwoDecimals(trimmed)) {
    return 'יש להזין עד שתי ספרות אחרי הנקודה.';
  }
  return null;
}

function validateDateInput(raw: string): string | null {
  if (raw.trim() === '') {
    return 'יש להזין תאריך.';
  }
  if (!isValidISODate(raw)) {
    return 'יש להזין תאריך תקין.';
  }
  return null;
}

/** בונה את רשימת מזהי השלבים בפועל עבור סוג תנועה נתון (income מוסיף work-type). */
function buildStepSequence(kind: TransactionKind | null): WizardStepId[] {
  const steps: WizardStepId[] = ['kind', 'details', 'payment'];
  if (kind === 'income') {
    steps.push('work-type');
  }
  steps.push('review');
  return steps;
}

const STEP_HEADINGS: Record<WizardStepId, string> = {
  kind: 'בחירת סוג תנועה',
  details: 'סכום, תאריך ותיאור',
  payment: 'אמצעי תשלום',
  'work-type': 'סוג עבודה',
  review: 'סקירה ושמירה',
};

interface LocationState {
  kind?: TransactionKind;
}

export function AddPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const deepLinkKind = (location.state as LocationState | null)?.kind ?? null;
  const deepLinkIsValid = deepLinkKind === 'income' || deepLinkKind === 'expense';

  const [data, setData] = useState<WizardData>(() => {
    const initial = createInitialWizardData(toISODate(new Date()));
    return deepLinkIsValid ? { ...initial, kind: deepLinkKind } : initial;
  });
  // כאשר יש deep-link תקין (location.state.kind), מדלגים על שלב 1 (kind כבר ידוע)
  // ומתחילים ישר בשלב 2 (details).
  const [stepIndex, setStepIndex] = useState(() => (deepLinkIsValid ? 1 : 0));
  const [touchedAmount, setTouchedAmount] = useState(false);
  const [touchedDate, setTouchedDate] = useState(false);
  const [kindSwitchHint, setKindSwitchHint] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const headingRef = useRef<HTMLHeadingElement>(null);
  const isFirstRender = useRef(true);

  const steps = useMemo(() => buildStepSequence(data.kind), [data.kind]);
  const currentStep = steps[stepIndex] ?? steps[steps.length - 1];

  const amountError = touchedAmount ? validateAmountInput(data.amount) : null;
  const dateError = touchedDate ? validateDateInput(data.occurredOn) : null;

  // Focus the step heading whenever the visible step changes, and announce it
  // via aria-live so screen-reader users get the same "step X of Y — heading"
  // context sighted users get from the progress indicator + heading itself.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
    } else {
      headingRef.current?.focus();
    }
    setAnnouncement(`שלב ${stepIndex + 1} מתוך ${steps.length}: ${STEP_HEADINGS[currentStep]}`);
  }, [currentStep, stepIndex, steps.length]);

  const goToStep = useCallback(
    (step: WizardStepId) => {
      const index = steps.indexOf(step);
      if (index !== -1) {
        setStepIndex(index);
      }
    },
    [steps],
  );

  const goNext = useCallback(() => {
    setStepIndex((current) => Math.min(current + 1, steps.length - 1));
  }, [steps.length]);

  const goBack = useCallback(() => {
    setStepIndex((current) => Math.max(current - 1, 0));
  }, []);

  function handleKindSelect(kind: TransactionKind) {
    setData((current) => {
      // אם אמצעי תשלום כבר נבחר ואינו תקף עוד עבור הסוג החדש (למשל "משכורת"
      // בהוצאה), יש לאפס אותו (ואת סוג העבודה) ולהודיע למשתמש בעדינות.
      const paymentStillValid =
        current.paymentMethod !== null && PAYMENT_METHODS_BY_KIND[kind].includes(current.paymentMethod);

      if (current.paymentMethod !== null && !paymentStillValid) {
        setKindSwitchHint('אמצעי התשלום וסוג העבודה אופסו כי הם לא רלוונטיים לסוג התנועה החדש.');
      } else if (kind === 'expense' && current.workType !== null) {
        setKindSwitchHint('סוג העבודה אופס כי הוא רלוונטי רק להכנסה.');
      } else {
        setKindSwitchHint(null);
      }

      return {
        ...current,
        kind,
        paymentMethod: paymentStillValid ? current.paymentMethod : null,
        workType: kind === 'expense' ? null : current.workType,
      };
    });
    goNext();
  }

  function handleAmountChange(value: string) {
    setTouchedAmount(true);
    setData((current) => ({ ...current, amount: value }));
  }

  function handleDateChange(value: string) {
    setTouchedDate(true);
    setData((current) => ({ ...current, occurredOn: value }));
  }

  function handleDescriptionChange(value: string) {
    setData((current) => ({ ...current, description: value }));
  }

  function handleDetailsNext() {
    setTouchedAmount(true);
    setTouchedDate(true);
    if (validateAmountInput(data.amount) || validateDateInput(data.occurredOn)) {
      return;
    }
    goNext();
  }

  function handlePaymentSelect(method: PaymentMethod) {
    setData((current) => ({ ...current, paymentMethod: method }));
    goNext();
  }

  function handleWorkTypeSelect(workType: 'regular' | 'casual') {
    setData((current) => ({ ...current, workType }));
    goNext();
  }

  async function handleSave() {
    if (!data.kind || !data.paymentMethod) {
      // לא אמור לקרות (השלבים הקודמים חוסמים הגעה לכאן ללא ערכים), אך שומר על טיפוס בטוח.
      return;
    }

    const amountValue = Number(data.amount.trim());
    const trimmedDescription = data.description.trim();

    const input = {
      kind: data.kind,
      amount: amountValue,
      occurred_on: data.occurredOn,
      description: trimmedDescription === '' ? null : trimmedDescription,
      payment_method: data.paymentMethod,
      work_type: data.kind === 'income' ? data.workType : null,
    };

    const clientError = validateTransactionInput(input);
    if (clientError) {
      setSaveError(clientError);
      return;
    }

    setSaving(true);
    setSaveError(null);
    const result = await addTransaction(input);
    setSaving(false);

    if (!result.ok) {
      setSaveError(result.error);
      return;
    }

    showToast('success', 'התנועה נשמרה בהצלחה');
    navigate('/home');
  }

  const showBack = stepIndex > 0;

  return (
    <div className="wizard-page">
      {/* Page-level H1 (visually hidden — the wizard's per-step H2 headings are the
          visible titles). Gives the route a proper top-of-hierarchy heading like
          every other page, so the wizard's H2s nest correctly under an H1. */}
      <h1 className="visually-hidden">הוספת תנועה</h1>

      <div aria-live="polite" className="visually-hidden">
        {announcement}
      </div>

      <WizardProgress currentPosition={stepIndex + 1} totalSteps={steps.length} />

      {kindSwitchHint && currentStep !== 'kind' ? (
        <p className="wizard-kind-switch-hint">{kindSwitchHint}</p>
      ) : null}

      <div className="wizard-step-container">
        {currentStep === 'kind' ? (
          <StepKind value={data.kind} onSelect={handleKindSelect} headingRef={headingRef} />
        ) : null}

        {currentStep === 'details' ? (
          <StepDetails
            amount={data.amount}
            occurredOn={data.occurredOn}
            description={data.description}
            amountError={amountError}
            dateError={dateError}
            onAmountChange={handleAmountChange}
            onDateChange={handleDateChange}
            onDescriptionChange={handleDescriptionChange}
            headingRef={headingRef}
          />
        ) : null}

        {currentStep === 'payment' && data.kind ? (
          <StepPaymentMethod
            kind={data.kind}
            value={data.paymentMethod}
            onSelect={handlePaymentSelect}
            headingRef={headingRef}
          />
        ) : null}

        {currentStep === 'work-type' ? (
          <StepWorkType value={data.workType} onSelect={handleWorkTypeSelect} headingRef={headingRef} />
        ) : null}

        {currentStep === 'review' && data.kind && data.paymentMethod ? (
          <StepReview
            kind={data.kind}
            amount={Number(data.amount.trim()) || 0}
            occurredOn={data.occurredOn}
            description={data.description}
            paymentMethod={data.paymentMethod}
            workType={data.kind === 'income' ? data.workType : null}
            saving={saving}
            saveError={saveError}
            onEditStep={goToStep}
            onSave={() => void handleSave()}
            headingRef={headingRef}
          />
        ) : null}
      </div>

      <div className="wizard-nav">
        {showBack ? (
          <Button variant="ghost" onClick={goBack} disabled={saving}>
            חזרה
          </Button>
        ) : (
          <span />
        )}

        {currentStep === 'details' ? (
          <Button
            variant="primary"
            onClick={handleDetailsNext}
            disabled={Boolean(validateAmountInput(data.amount) || validateDateInput(data.occurredOn))}
          >
            המשך
          </Button>
        ) : null}
      </div>
    </div>
  );
}
