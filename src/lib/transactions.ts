/**
 * שירותי CRUD + סיכום עבור טבלת public.transactions.
 * כל הפעולות מוגבלות למשתמש המחובר (RLS בשרת), אך לשם הגנה בשכבות (defense in depth)
 * אנו גם מסננים במפורש לפי user_id כאשר יש session פעיל.
 */
import { supabase } from './supabase';
import { getPeriodRange } from './dates';
import { err, ok, toHebrewDbError, type Result } from './result';
import type { Period, Transaction, TransactionInsert, TransactionUpdate } from './types';
import { validateTransactionInput, validateTransactionUpdate } from './validation';

const NO_SESSION_ERROR = 'יש להתחבר מחדש.';

/** שולף את מזהה המשתמש המחובר מתוך ה-session הנוכחי, או null אם אין session. */
async function getCurrentUserId(): Promise<string | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    console.error(error);
    return null;
  }
  return data.session?.user.id ?? null;
}

export interface ListTransactionsOptions {
  kind?: Transaction['kind'];
  period?: Period;
  limit?: number;
  offset?: number;
}

export interface TransactionSummary {
  income: number;
  expense: number;
  net: number;
  count: number;
}

/** מחזיר רשימת תנועות של המשתמש המחובר, ממוינת מהחדש לישן, עם סינון/עימוד אופציונליים. */
export async function listTransactions(
  opts: ListTransactionsOptions = {},
): Promise<Result<Transaction[]>> {
  const uid = await getCurrentUserId();
  if (!uid) return err(NO_SESSION_ERROR);

  let query = supabase
    .from('transactions')
    .select('*')
    .eq('user_id', uid)
    .order('occurred_on', { ascending: false })
    .order('created_at', { ascending: false });

  if (opts.kind) {
    query = query.eq('kind', opts.kind);
  }

  if (opts.period) {
    const { from, to } = getPeriodRange(opts.period);
    query = query.gte('occurred_on', from).lte('occurred_on', to);
  }

  if (opts.limit !== undefined) {
    const start = opts.offset ?? 0;
    const end = start + opts.limit - 1;
    query = query.range(start, end);
  }

  const { data, error } = await query;
  if (error) return err(toHebrewDbError(error));

  return ok((data ?? []) as Transaction[]);
}

/** מוסיף תנועה חדשה, עם ולידציה בצד הלקוח לפני פנייה לרשת. */
export async function addTransaction(input: TransactionInsert): Promise<Result<Transaction>> {
  const validationError = validateTransactionInput(input);
  if (validationError) return err(validationError);

  const uid = await getCurrentUserId();
  if (!uid) return err(NO_SESSION_ERROR);

  const { data, error } = await supabase
    .from('transactions')
    .insert({ ...input, user_id: uid })
    .select('*')
    .single();

  if (error) return err(toHebrewDbError(error));

  return ok(data as Transaction);
}

/** מעדכן תנועה קיימת (השייכת למשתמש המחובר), עם ולידציה על שדות ה-patch שסופקו. */
export async function updateTransaction(
  id: string,
  patch: TransactionUpdate,
): Promise<Result<Transaction>> {
  const validationError = validateTransactionUpdate(patch);
  if (validationError) return err(validationError);

  const uid = await getCurrentUserId();
  if (!uid) return err(NO_SESSION_ERROR);

  const { data, error } = await supabase
    .from('transactions')
    .update(patch)
    .eq('id', id)
    .eq('user_id', uid)
    .select('*')
    .single();

  if (error) return err(toHebrewDbError(error));

  return ok(data as Transaction);
}

/** מוחק תנועה קיימת (השייכת למשתמש המחובר). */
export async function deleteTransaction(id: string): Promise<Result<true>> {
  const uid = await getCurrentUserId();
  if (!uid) return err(NO_SESSION_ERROR);

  const { error } = await supabase.from('transactions').delete().eq('id', id).eq('user_id', uid);

  if (error) return err(toHebrewDbError(error));

  return ok(true as const);
}

/**
 * מחשב סיכום הכנסות/הוצאות עבור טווח הזמן המבוקש.
 * הסכימה מתבצעת בצד הלקוח באמצעות אריתמטיקת אגורות שלמות (עיגול ל-Math.round(amount*100))
 * כדי להימנע מסחיפה (drift) של נקודה צפה בחיבור סכומים כספיים.
 */
export async function getSummary(period: Period): Promise<Result<TransactionSummary>> {
  const uid = await getCurrentUserId();
  if (!uid) return err(NO_SESSION_ERROR);

  const { from, to } = getPeriodRange(period);

  const { data, error } = await supabase
    .from('transactions')
    .select('kind, amount')
    .eq('user_id', uid)
    .gte('occurred_on', from)
    .lte('occurred_on', to);

  if (error) return err(toHebrewDbError(error));

  let incomeAgorot = 0;
  let expenseAgorot = 0;
  let count = 0;

  for (const row of (data ?? []) as Pick<Transaction, 'kind' | 'amount'>[]) {
    const agorot = Math.round(Number(row.amount) * 100);
    if (row.kind === 'income') {
      incomeAgorot += agorot;
    } else {
      expenseAgorot += agorot;
    }
    count += 1;
  }

  const income = incomeAgorot / 100;
  const expense = expenseAgorot / 100;
  const net = (incomeAgorot - expenseAgorot) / 100;

  return ok({ income, expense, net, count });
}
