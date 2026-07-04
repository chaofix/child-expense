/**
 * שירותי גישה לטבלת public.profiles.
 * ה-API נשמר גנרי (patch חלקי) כדי לשמש בהמשך גם את שכבת האימות (auth) ליצירת/עדכון
 * פרופיל בעת התחברות ראשונה.
 */
import { supabase } from './supabase';
import { err, ok, toHebrewDbError, type Result } from './result';
import type { Profile } from './types';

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

/** מחזיר את פרופיל המשתמש המחובר, או null אם עדיין לא נוצר. */
export async function getOwnProfile(): Promise<Result<Profile | null>> {
  const uid = await getCurrentUserId();
  if (!uid) return err(NO_SESSION_ERROR);

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', uid)
    .maybeSingle();

  if (error) return err(toHebrewDbError(error));

  return ok((data as Profile | null) ?? null);
}

/**
 * יוצר/מעדכן (upsert) את פרופיל המשתמש המחובר. ה-id נלקח תמיד מה-session הנוכחי,
 * ולא מה-patch שסופק, כדי למנוע כתיבה לפרופיל של משתמש אחר.
 */
export async function upsertOwnProfile(patch: Partial<Profile>): Promise<Result<Profile>> {
  const uid = await getCurrentUserId();
  if (!uid) return err(NO_SESSION_ERROR);

  const { id: _ignoredId, ...rest } = patch;
  void _ignoredId;

  const { data, error } = await supabase
    .from('profiles')
    .upsert({ ...rest, id: uid })
    .select('*')
    .single();

  if (error) return err(toHebrewDbError(error));

  return ok(data as Profile);
}
