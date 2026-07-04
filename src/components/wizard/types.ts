/**
 * M-31 — טיפוסים משותפים לאשף הוספת התנועה (/add).
 * WizardData הוא אובייקט המצב היחיד שנשמר לאורך כל השלבים כדי ש"חזרה"/"קדימה"
 * לעולם לא יאבדו נתונים שכבר הוזנו.
 */
import type { PaymentMethod, TransactionKind, WorkType } from '../../lib';

/** שלבי האשף האפשריים. 'work-type' מדולג עבור הוצאה. */
export type WizardStepId = 'kind' | 'details' | 'payment' | 'work-type' | 'review';

/**
 * מצב הטופס המצטבר. כל השדות אופציונליים כי הם מתמלאים בהדרגה — כל שלב קורא
 * את מה שהוא צריך ומעדכן רק את השדות שבאחריותו.
 */
export interface WizardData {
  kind: TransactionKind | null;
  amount: string;
  occurredOn: string;
  description: string;
  paymentMethod: PaymentMethod | null;
  workType: WorkType | null;
}

export function createInitialWizardData(defaultDate: string): WizardData {
  return {
    kind: null,
    amount: '',
    occurredOn: defaultDate,
    description: '',
    paymentMethod: null,
    workType: null,
  };
}
