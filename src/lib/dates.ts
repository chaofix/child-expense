/**
 * פונקציות טהורות לעבודה עם תאריכים וטווחי זמן, ללא תלות ב-Supabase.
 * חשוב: תמיד עובדים עם רכיבי התאריך המקומיים (getFullYear/getMonth/getDate),
 * ולעולם לא עם toISOString() — שממיר ל-UTC ועלול לגרום לשגיאת "יום אחד קדימה/אחורה"
 * למשתמשים במזרח UTC (כמו ישראל) בשעות הלילה המוקדמות.
 */
import type { Period } from './types';

/** ממיר Date לתאריך ISO (YYYY-MM-DD) לפי רכיבי התאריך המקומיים — לא UTC. */
export function toISODate(d: Date): string {
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** בונה Date מקומי מתחילת היום (00:00:00) עבור תאריך נתון. */
function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** מוסיף/מחסיר ימים מתאריך מקומי, ללא תלות באזור זמן. */
function addDays(d: Date, days: number): Date {
  const result = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * מחזיר טווח תאריכים (ISO, כולל שני הקצוות) עבור טווח הזמן המבוקש, ביחס לתאריך נוכחי.
 * - daily: היום בלבד.
 * - weekly: שבוע קלנדרי המתחיל ביום ראשון (מוסכמה ישראלית) — מיום ראשון האחרון (או היום אם היום ראשון)
 *   ועד יום שבת שאחריו.
 * - monthly: מהיום הראשון ועד היום האחרון של החודש הנוכחי.
 */
export function getPeriodRange(period: Period, now: Date = new Date()): { from: string; to: string } {
  const today = startOfDay(now);

  if (period === 'daily') {
    const iso = toISODate(today);
    return { from: iso, to: iso };
  }

  if (period === 'weekly') {
    // getDay(): 0 = ראשון ... 6 = שבת
    const dayOfWeek = today.getDay();
    const sunday = addDays(today, -dayOfWeek);
    const saturday = addDays(sunday, 6);
    return { from: toISODate(sunday), to: toISODate(saturday) };
  }

  // monthly
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  return { from: toISODate(firstOfMonth), to: toISODate(lastOfMonth) };
}

/** מעצב סכום כמטבע שקל חדש (₪) לפי לוקאל עברי. */
export function formatILS(n: number): string {
  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    maximumFractionDigits: 2,
  }).format(n);
}

/**
 * מעצב תאריך ISO (YYYY-MM-DD) לתצוגה בעברית (לדוגמה "5 בינואר 2026").
 * מפרש את מחרוזת ה-ISO כתאריך מקומי (לא UTC) כדי למנוע סטייה של יום.
 */
export function formatHebrewDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  const localDate = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('he-IL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(localDate);
}
