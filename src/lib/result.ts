/**
 * טיפוס תוצאה גנרי לשכבת הנתונים: הצלחה עם מידע, או כישלון עם הודעת שגיאה בעברית.
 * המטרה: לעולם לא "לבלוע" שגיאה בשקט — הקוד הגולמי תמיד מודפס ל-console.error,
 * וההודעה המוצגת למשתמש מתורגמת לעברית ברורה.
 */
export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function err<T = never>(error: string): Result<T> {
  return { ok: false, error };
}

const NETWORK_UNREACHABLE_MESSAGE = 'אין חיבור לשרת. נסה שוב.';
const RLS_VIOLATION_MESSAGE = 'אין הרשאה לפעולה זו.';
const CHECK_CONSTRAINT_MESSAGE = 'הנתונים שהוזנו אינם תקינים.';
const DEFAULT_MESSAGE = 'אירעה שגיאה. נסה שוב.';

/**
 * ממפה שגיאה גולמית מ-Supabase/PostgREST/רשת להודעת עברית ברורה למשתמש.
 * תמיד מדפיסה את השגיאה המקורית ל-console.error לצורך דיבוג — אף פעם לא "בולעת" שגיאה בשקט.
 */
export function toHebrewDbError(e: unknown): string {
  console.error(e);

  const code = extractCode(e);
  const message = extractMessage(e).toLowerCase();

  // כשל רשת: fetch נכשל / TypeError: Failed to fetch / אין אינטרנט
  if (
    code === undefined &&
    (message.includes('failed to fetch') ||
      message.includes('networkerror') ||
      message.includes('network request failed') ||
      message.includes('load failed') ||
      message.includes('fetch failed'))
  ) {
    return NETWORK_UNREACHABLE_MESSAGE;
  }

  // הפרת RLS: Postgres error code 42501 (insufficient_privilege), או PostgREST 401/403
  if (
    code === '42501' ||
    code === 'PGRST301' ||
    message.includes('row-level security') ||
    message.includes('permission denied') ||
    message.includes('rls')
  ) {
    return RLS_VIOLATION_MESSAGE;
  }

  // הפרת אילוץ CHECK/NOT NULL/FOREIGN KEY: Postgres error codes 23xxx
  if (
    (typeof code === 'string' && code.startsWith('23')) ||
    message.includes('check constraint') ||
    message.includes('violates') ||
    message.includes('constraint')
  ) {
    return CHECK_CONSTRAINT_MESSAGE;
  }

  return DEFAULT_MESSAGE;
}

function extractCode(e: unknown): string | undefined {
  if (e && typeof e === 'object' && 'code' in e) {
    const code = (e as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

function extractMessage(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) {
    const message = (e as { message?: unknown }).message;
    if (typeof message === 'string') return message;
  }
  if (e instanceof Error) return e.message;
  if (typeof e === 'string') return e;
  return '';
}
