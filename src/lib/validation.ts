/**
 * ולידציה טהורה בצד הלקוח, המשקפת את אילוצי מסד הנתונים (ראו migration M-11):
 * - amount > 0, סופי, ועד 9999999999.99 (numeric(12,2))
 * - payment_method = 'salary' מותר רק כאשר kind = 'income' (chk_payment_method_by_kind)
 * - work_type לא NULL מותר רק כאשר kind = 'income' (chk_work_type_by_kind)
 * - occurred_on חייב להיות תאריך תקין בפורמט YYYY-MM-DD
 *
 * המטרה: לתפוס שגיאות ולהחזיר הודעת עברית ברורה *לפני* פנייה לרשת, ללא תלות ב-Supabase,
 * כך שניתן לבדוק את הלוגיקה הזו ביחידות (unit tests) במהירות.
 */
import { PAYMENT_METHODS_BY_KIND, type TransactionInsert, type TransactionUpdate } from './types';

const MAX_AMOUNT = 9999999999.99;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** בודק שמחרוזת ISO (YYYY-MM-DD) מייצגת תאריך קלנדרי אמיתי (כולל שנים מעוברות וכו'). */
function isValidISODate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  if (month < 1 || month > 12) return false;

  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

/**
 * מוודא שדה סכום (amount): מספר, סופי, גדול מ-0, ולא חורג מהטווח המותר במסד הנתונים.
 */
function validateAmount(amount: number): string | null {
  if (typeof amount !== 'number' || Number.isNaN(amount) || !Number.isFinite(amount)) {
    return 'יש להזין סכום תקין.';
  }
  if (amount <= 0) {
    return 'הסכום חייב להיות גדול מ-0.';
  }
  if (amount > MAX_AMOUNT) {
    return 'הסכום גדול מדי.';
  }
  return null;
}

/**
 * מוודא קלט חדש להוספת תנועה (TransactionInsert) מול כל אילוצי מסד הנתונים.
 * מחזיר null אם תקין, או הודעת שגיאה בעברית אם לא.
 */
export function validateTransactionInput(input: TransactionInsert): string | null {
  const amountError = validateAmount(input.amount);
  if (amountError) return amountError;

  if (input.occurred_on !== undefined && !isValidISODate(input.occurred_on)) {
    return 'יש להזין תאריך תקין.';
  }

  const allowedPaymentMethods = PAYMENT_METHODS_BY_KIND[input.kind];
  if (!allowedPaymentMethods.includes(input.payment_method)) {
    return 'אמצעי התשלום שנבחר אינו תואם לסוג התנועה.';
  }

  if (input.kind === 'expense' && input.work_type != null) {
    return 'סוג עבודה רלוונטי רק להכנסה.';
  }

  return null;
}

/**
 * מוודא עדכון חלקי (TransactionUpdate) — בודקת רק את השדות שהופיעו בפועל ב-patch.
 * כאשר kind לא כלול ב-patch, בדיקות התלויות ב-kind (אמצעי תשלום/סוג עבודה) מדולגות,
 * שכן אין מספיק מידע כדי לאמת קונסיסטנטיות מבלי לשלוף את הרשומה הקיימת.
 */
export function validateTransactionUpdate(patch: TransactionUpdate): string | null {
  if (patch.amount !== undefined) {
    const amountError = validateAmount(patch.amount);
    if (amountError) return amountError;
  }

  if (patch.occurred_on !== undefined && !isValidISODate(patch.occurred_on)) {
    return 'יש להזין תאריך תקין.';
  }

  if (patch.kind !== undefined && patch.payment_method !== undefined) {
    const allowedPaymentMethods = PAYMENT_METHODS_BY_KIND[patch.kind];
    if (!allowedPaymentMethods.includes(patch.payment_method)) {
      return 'אמצעי התשלום שנבחר אינו תואם לסוג התנועה.';
    }
  }

  if (patch.kind === 'expense' && patch.work_type != null) {
    return 'סוג עבודה רלוונטי רק להכנסה.';
  }

  return null;
}
