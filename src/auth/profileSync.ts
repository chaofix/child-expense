/**
 * M-21 — סנכרון פרופיל וזיהוי כפילויות זהות (§6.2 ב-PRD).
 *
 * בכל התחברות מוצלחת:
 * 1. קוראים את רשימת ה-identities המחוברים למשתמש (supabase.auth.getUserIdentities()).
 * 2. אם אין שורת פרופיל — יוצרים אחת חדשה (linked_providers = הרשימה הנוכחית).
 * 3. אם יש שורת פרופיל — משווים את רשימת הספקים לעומת profiles.linked_providers.
 *    אם הופיע ספק חדש (לדוגמה: המשתמש נרשם באימייל ואז התחבר עם Google לאותו אימייל),
 *    מעדכנים את linked_providers ומחזירים איזה ספק "התחבר עכשיו" כדי שהמסך יציג התראה.
 * 4. תמיד משקפים email/avatar_url עדכניים (אם השתנו אצל הספק מאז ההתחברות האחרונה).
 *
 * הפונקציה הזו לעולם לא זורקת — שגיאות מודפסות ל-console.error (מסונן, ללא טוקנים/סיסמאות)
 * ומוחזרות כ-Result-כמו-אובייקט כדי שה-AuthProvider יוכל להציג הודעה ידידותית ולא לקרוס.
 */
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/types';
import type { User } from '@supabase/supabase-js';

export interface ProfileSyncResult {
  /** הפרופיל המעודכן (null אם הסנכרון נכשל ולא הצלחנו לקרוא/ליצור שורה). */
  profile: Profile | null;
  /**
   * ספק שהתגלה כ"חדש" ביחס לרשימה השמורה — כלומר המשתמש חיבר עכשיו שיטת התחברות
   * נוספת לאותו חשבון קיים. null אם מדובר במשתמש חדש לגמרי או שלא נוסף ספק.
   */
  newlyLinked: string | null;
  /** הודעת שגיאה ידידותית בעברית — מוצגת רק אם רלוונטי, לעולם לא זורקת. */
  error: string | null;
}

const GENERIC_SYNC_ERROR = 'שגיאה בסנכרון הפרופיל. נסה שוב.';

/**
 * פונקציה טהורה (ניתנת לבדיקה בבידוד): מחזירה את הספקים ב-`current` שאינם קיימים ב-`stored`.
 * לא תלויה ברשת/Supabase — קלט ופלט בלבד, כדי לאפשר בדיקות יחידה פשוטות.
 */
export function diffProviders(current: string[], stored: string[]): string[] {
  const storedSet = new Set(stored);
  return current.filter((provider) => !storedSet.has(provider));
}

/** ממזג שתי רשימות ספקים לרשימה ייחודית וממוינת (יציבה, לצורך אחסון עקבי במסד הנתונים). */
function mergeProviders(a: string[], b: string[]): string[] {
  return Array.from(new Set([...a, ...b])).sort();
}

/** גוזר שם תצוגה ברירת מחדל מתוך metadata של הספק, ואם אין — החלק שלפני ה-@ באימייל. */
function deriveDisplayName(user: User): string | null {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const fullName = metadata?.full_name;
  const displayName = metadata?.display_name;

  if (typeof fullName === 'string' && fullName.trim()) return fullName.trim();
  if (typeof displayName === 'string' && displayName.trim()) return displayName.trim();

  if (user.email) {
    const localPart = user.email.split('@')[0];
    if (localPart) return localPart;
  }

  return null;
}

/** גוזר avatar_url מתוך metadata של הספק (Google מספק avatar_url בדרך כלל), או null. */
function deriveAvatarUrl(user: User): string | null {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const avatarUrl = metadata?.avatar_url;
  return typeof avatarUrl === 'string' && avatarUrl.trim() ? avatarUrl.trim() : null;
}

/** מזהה את ספק ההתחברות הנוכחי (app_metadata.provider), עם נפילה חזרה לספק הראשון ברשימה. */
function deriveCurrentProvider(user: User, providers: string[]): string | null {
  const appMetadata = user.app_metadata as Record<string, unknown> | undefined;
  const provider = appMetadata?.provider;
  if (typeof provider === 'string' && provider) return provider;
  return providers[0] ?? null;
}

/**
 * מריץ את לוגיקת הסנכרון המלאה מול Supabase. נקראת מתוך AuthProvider אחרי SIGNED_IN/
 * INITIAL_SESSION (כאשר יש session פעיל). אף פעם לא זורקת — תמיד מחזירה ProfileSyncResult.
 */
export async function syncProfileAfterSignIn(user: User): Promise<ProfileSyncResult> {
  try {
    const { data: identitiesData, error: identitiesError } =
      await supabase.auth.getUserIdentities();

    if (identitiesError) {
      logSanitized(identitiesError);
      return { profile: null, newlyLinked: null, error: GENERIC_SYNC_ERROR };
    }

    const currentProviders = (identitiesData?.identities ?? [])
      .map((identity) => identity.provider)
      .filter((provider): provider is string => Boolean(provider));

    // אם משום מה אין identities (מקרה קצה נדיר), נופלים חזרה על ספק ההתחברות הנוכחי בלבד.
    const fallbackProvider = deriveCurrentProvider(user, []);
    const providers = currentProviders.length > 0 ? currentProviders : fallbackProvider ? [fallbackProvider] : [];

    const { data: existingProfile, error: readError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (readError) {
      logSanitized(readError);
      return { profile: null, newlyLinked: null, error: GENERIC_SYNC_ERROR };
    }

    const typedExisting = (existingProfile as Profile | null) ?? null;
    const email = user.email ?? null;
    const avatarUrl = deriveAvatarUrl(user);

    if (!typedExisting) {
      // משתמש חדש לגמרי: יוצרים שורת פרופיל ראשונית.
      const primaryProvider = deriveCurrentProvider(user, providers) ?? providers[0] ?? null;

      const { data: inserted, error: insertError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email,
          display_name: deriveDisplayName(user),
          avatar_url: avatarUrl,
          primary_provider: primaryProvider,
          linked_providers: providers,
        })
        .select('*')
        .single();

      if (insertError) {
        logSanitized(insertError);
        return { profile: null, newlyLinked: null, error: GENERIC_SYNC_ERROR };
      }

      return { profile: inserted as Profile, newlyLinked: null, error: null };
    }

    // משתמש קיים: משווים ספקים ומזהים אם התווסף ספק חדש (M-21 — התראת קישור).
    const storedProviders = typedExisting.linked_providers ?? [];
    const newProviders = diffProviders(providers, storedProviders);
    const newlyLinked = newProviders.length > 0 ? newProviders[0] : null;

    const mergedProviders =
      newProviders.length > 0 ? mergeProviders(storedProviders, providers) : storedProviders;

    // משקפים email/avatar_url עדכניים בכל התחברות, גם אם לא התווסף ספק חדש.
    const needsEmailUpdate = email !== typedExisting.email;
    const needsAvatarUpdate = avatarUrl !== typedExisting.avatar_url;
    const needsProvidersUpdate = newProviders.length > 0;

    if (!needsEmailUpdate && !needsAvatarUpdate && !needsProvidersUpdate) {
      return { profile: typedExisting, newlyLinked: null, error: null };
    }

    const { data: updated, error: updateError } = await supabase
      .from('profiles')
      .update({
        ...(needsEmailUpdate ? { email } : {}),
        ...(needsAvatarUpdate ? { avatar_url: avatarUrl } : {}),
        ...(needsProvidersUpdate ? { linked_providers: mergedProviders } : {}),
      })
      .eq('id', user.id)
      .select('*')
      .single();

    if (updateError) {
      logSanitized(updateError);
      // עדיין מחזירים את הפרופיל הקיים כדי שהאפליקציה תמשיך לתפקד, גם אם העדכון נכשל.
      return { profile: typedExisting, newlyLinked: null, error: GENERIC_SYNC_ERROR };
    }

    return { profile: updated as Profile, newlyLinked, error: null };
  } catch (e) {
    logSanitized(e);
    return { profile: null, newlyLinked: null, error: GENERIC_SYNC_ERROR };
  }
}

/**
 * מדפיס שגיאה ל-console.error תוך הסרת שדות רגישים אפשריים (טוקנים/סיסמאות) שעלולים
 * להופיע בטעות באובייקט שגיאה גולמי, ומדפיס רק name/message/code/status.
 */
function logSanitized(e: unknown): void {
  if (e && typeof e === 'object') {
    const { name, message, code, status } = e as Record<string, unknown>;
    console.error('[profileSync]', { name, message, code, status });
    return;
  }
  console.error('[profileSync]', String(e));
}
