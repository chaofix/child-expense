/**
 * M-20 — Context אימות מרכזי: bootstrap של session, מנוי ל-onAuthStateChange,
 * וחשיפת פעולות ההתחברות/הרשמה/יציאה למסכי ה-UI דרך useAuth().
 *
 * בעיצוב מכוון: הפונקציה syncProfileAfterSignIn (M-21) לעולם לא זורקת — תוצאתה
 * משתקפת ב-state (profile / newlyLinkedProvider / syncError) ולא בזריקת חריגה שתקריס רינדור.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AuthError, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/types';
import { syncProfileAfterSignIn } from './profileSync';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  profile: Profile | null;
  /** ספק שזוהה כ"התחבר עכשיו" לחשבון קיים — כאשר אינו null יש להציג את LinkedProviderModal. */
  newlyLinkedProvider: string | null;
  dismissNewlyLinked: () => void;
  /** true בין קבלת אירוע PASSWORD_RECOVERY לבין קריאה מוצלחת ל-updatePassword. */
  recoveryMode: boolean;
  /** הודעת שגיאה ידידותית אם סנכרון הפרופיל נכשל (לא חוסם UI, רק ליידוע/טוסט). */
  syncError: string | null;
  clearSyncError: () => void;
  signUpWithPassword: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<{ ok: true } | { ok: false; error: AuthError }>;
  signInWithPassword: (
    email: string,
    password: string,
  ) => Promise<{ ok: true } | { ok: false; error: AuthError }>;
  signInWithGoogle: () => Promise<{ ok: true } | { ok: false; error: AuthError }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ ok: true } | { ok: false; error: AuthError }>;
  updatePassword: (newPassword: string) => Promise<{ ok: true } | { ok: false; error: AuthError }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * כתובת החזרה (redirectTo) לכל פעולה שדורשת ניווט חזרה מהספק/מייל: תמיד נגזרת מ-
 * window.location.origin + import.meta.env.BASE_URL בלבד — לעולם לא מקלט משתמש —
 * כדי למנוע open-redirect.
 */
function getAuthRedirectUrl(): string {
  return window.location.origin + import.meta.env.BASE_URL;
}

/** מדפיס שגיאה ל-console.error תוך הסרת שדות רגישים, בלי טוקנים/סיסמאות. */
function logSanitizedAuthError(context: string, error: unknown): void {
  if (error && typeof error === 'object') {
    const { name, message, code, status } = error as Record<string, unknown>;
    console.error(`[auth:${context}]`, { name, message, code, status });
    return;
  }
  console.error(`[auth:${context}]`, String(error));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [newlyLinkedProvider, setNewlyLinkedProvider] = useState<string | null>(null);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // מונע race: אם משתמש מתנתק בזמן שסנכרון פרופיל עדיין רץ, לא רוצים להחיל את התוצאה המאוחרת.
  const syncTokenRef = useRef(0);

  const runProfileSync = useCallback(async (signedInUser: User) => {
    const token = ++syncTokenRef.current;
    const result = await syncProfileAfterSignIn(signedInUser);

    if (token !== syncTokenRef.current) {
      // כבר קרה אירוע auth אחר (למשל SIGNED_OUT) בזמן שהסנכרון רץ — מתעלמים מהתוצאה המיושנת.
      return;
    }

    setProfile(result.profile);
    if (result.newlyLinked) {
      setNewlyLinkedProvider(result.newlyLinked);
    }
    if (result.error) {
      setSyncError(result.error);
    }
  }, []);

  useEffect(() => {
    let active = true;

    // Bootstrap ראשוני: getSession לפני שמנויים ל-onAuthStateChange, כדי לדעת מייד
    // אם יש session קיים (למשל אחרי רענון דף).
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          logSanitizedAuthError('getSession', error);
        }
        const initialUser = data.session?.user ?? null;
        setUser(initialUser);
        if (initialUser) {
          void runProfileSync(initialUser);
        }
      })
      .catch((e) => {
        if (!active) return;
        logSanitizedAuthError('getSession', e);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      switch (event) {
        case 'INITIAL_SESSION': {
          setUser(session?.user ?? null);
          if (session?.user) void runProfileSync(session.user);
          setLoading(false);
          break;
        }
        case 'SIGNED_IN': {
          setUser(session?.user ?? null);
          if (session?.user) void runProfileSync(session.user);
          setLoading(false);
          break;
        }
        case 'TOKEN_REFRESHED': {
          setUser(session?.user ?? null);
          break;
        }
        case 'PASSWORD_RECOVERY': {
          setUser(session?.user ?? null);
          setRecoveryMode(true);
          setLoading(false);
          break;
        }
        case 'SIGNED_OUT': {
          syncTokenRef.current += 1; // מבטל כל סנכרון פרופיל שעדיין "בטיסה".
          setUser(null);
          setProfile(null);
          setNewlyLinkedProvider(null);
          setRecoveryMode(false);
          setSyncError(null);
          setLoading(false);
          break;
        }
        default: {
          // USER_UPDATED / MFA_CHALLENGE_VERIFIED וכדומה — רק מעדכנים את המשתמש אם יש session.
          if (session?.user) setUser(session.user);
          break;
        }
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [runProfileSync]);

  const dismissNewlyLinked = useCallback(() => setNewlyLinkedProvider(null), []);
  const clearSyncError = useCallback(() => setSyncError(null), []);

  const signUpWithPassword = useCallback(
    async (email: string, password: string, displayName: string) => {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: getAuthRedirectUrl(),
          data: { display_name: displayName },
        },
      });
      if (error) {
        logSanitizedAuthError('signUp', error);
        return { ok: false as const, error };
      }
      return { ok: true as const };
    },
    [],
  );

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      logSanitizedAuthError('signInWithPassword', error);
      return { ok: false as const, error };
    }
    return { ok: true as const };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: getAuthRedirectUrl() },
    });
    if (error) {
      logSanitizedAuthError('signInWithOAuth', error);
      return { ok: false as const, error };
    }
    return { ok: true as const };
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      logSanitizedAuthError('signOut', error);
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getAuthRedirectUrl(),
    });
    if (error) {
      logSanitizedAuthError('resetPasswordForEmail', error);
      return { ok: false as const, error };
    }
    return { ok: true as const };
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      logSanitizedAuthError('updateUser', error);
      return { ok: false as const, error };
    }
    setRecoveryMode(false);
    return { ok: true as const };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      profile,
      newlyLinkedProvider,
      dismissNewlyLinked,
      recoveryMode,
      syncError,
      clearSyncError,
      signUpWithPassword,
      signInWithPassword,
      signInWithGoogle,
      signOut,
      sendPasswordReset,
      updatePassword,
    }),
    [
      user,
      loading,
      profile,
      newlyLinkedProvider,
      dismissNewlyLinked,
      recoveryMode,
      syncError,
      clearSyncError,
      signUpWithPassword,
      signInWithPassword,
      signInWithGoogle,
      signOut,
      sendPasswordReset,
      updatePassword,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth חייב לפעול בתוך AuthProvider.');
  }
  return context;
}
