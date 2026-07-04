/**
 * M-20 — מסך התחברות/הרשמה. Mobile-first, Card ממורכזת, כותרת האפליקציה, ולשוניות
 * להחלפה בין התחברות/הרשמה. תומך גם במצב "שחזור סיסמה" (PASSWORD_RECOVERY) המציג
 * טופס סיסמה חדשה בלבד.
 *
 * כל הודעות השגיאה הגולמיות מ-Supabase ממופות להודעות עברית ברורות — ראו mapAuthErrorToHebrew.
 */
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { AuthError } from '@supabase/supabase-js';
import { Button, Card, Field, Tabs, useToast } from '../components/ds';
import { useAuth } from '../auth/AuthProvider';

type Mode = 'signin' | 'signup';

const MIN_PASSWORD_LENGTH = 8;

/**
 * ממפה שגיאת Supabase Auth גולמית להודעת עברית ברורה, לפי הרשימה המפורשת בדרישות המוצר.
 * תמיד בודקת קודם את המקרים הספציפיים (כולל קוד סטטוס rate-limit) ורק בסוף נופלת לברירת מחדל.
 */
function mapAuthErrorToHebrew(error: AuthError): string {
  const message = error.message.toLowerCase();

  if (error.status === 429 || message.includes('rate limit')) {
    return 'יותר מדי ניסיונות. נסה שוב בעוד מספר דקות.';
  }

  if (message.includes('invalid login credentials')) {
    return 'אימייל או סיסמה שגויים';
  }

  if (
    message.includes('user already registered') ||
    message.includes('user_already_exists') ||
    message.includes('already registered')
  ) {
    return 'כבר קיים חשבון עם האימייל הזה. התחבר באמצעות השיטה המקורית.';
  }

  if (message.includes('email not confirmed')) {
    return 'האימייל טרם אושר. בדוק את תיבת הדואר שלך.';
  }

  if (message.includes('password') && (message.includes('weak') || message.includes('should be at least'))) {
    return 'הסיסמה חלשה מדי (לפחות 8 תווים)';
  }

  return 'ההתחברות נכשלה. נסה שוב.';
}

/** true אם השגיאה היא "כבר קיים חשבון" — המקרה שבו יש להחליף ללשונית ההתחברות. */
function isAlreadyRegisteredError(error: AuthError): boolean {
  const message = error.message.toLowerCase();
  return (
    message.includes('user already registered') ||
    message.includes('user_already_exists') ||
    message.includes('already registered')
  );
}

/** Google "G" logo — inline SVG דקורטיבי (aria-hidden), הכפתור עצמו נושא את התווית. */
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.82z"
        fill="#4285F4"
      />
      <path
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.27v3.1A12 12 0 0 0 12 24z"
        fill="#34A853"
      />
      <path
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.27a12 12 0 0 0 0 10.78l4-3.1z"
        fill="#FBBC05"
      />
      <path
        d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4 3.1C6.22 6.86 8.87 4.75 12 4.75z"
        fill="#EA4335"
      />
    </svg>
  );
}

/**
 * מסך התחברות/הרשמה מלא: כותרת האפליקציה, לשוניות התחברות/הרשמה, טופס לפי הלשונית
 * הפעילה, כפתור Google בשתי הלשוניות, וקישור "שכחת סיסמה?". במצב recoveryMode
 * (אירוע PASSWORD_RECOVERY) מוצג רק טופס סיסמה חדשה.
 */
export function AuthPage() {
  const {
    recoveryMode,
    signInWithPassword,
    signUpWithPassword,
    signInWithGoogle,
    sendPasswordReset,
    updatePassword,
  } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<Mode>('signin');

  if (recoveryMode) {
    return (
      <AuthShell>
        <RecoveryForm updatePassword={updatePassword} />
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <Tabs
        label="התחברות או הרשמה"
        value={mode}
        onChange={(value) => setMode(value as Mode)}
        items={[
          {
            value: 'signin',
            label: 'התחברות',
            content: (
              <SignInForm
                signInWithPassword={signInWithPassword}
                signInWithGoogle={signInWithGoogle}
                sendPasswordReset={sendPasswordReset}
                showToast={showToast}
              />
            ),
          },
          {
            value: 'signup',
            label: 'הרשמה',
            content: (
              <SignUpForm
                signUpWithPassword={signUpWithPassword}
                signInWithGoogle={signInWithGoogle}
                showToast={showToast}
                onSwitchToSignIn={() => setMode('signin')}
              />
            ),
          },
        ]}
      />
    </AuthShell>
  );
}

/** מעטפת חזותית משותפת: כרטיס ממורכז, mobile-first, עם כותרת האפליקציה. */
function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minBlockSize: '100dvh',
        padding: 'var(--sp-4)',
      }}
    >
      <div style={{ inlineSize: '100%', maxInlineSize: '420px' }}>
        <Card padding="lg">
          <h1 style={{ textAlign: 'center', marginBlockEnd: 'var(--sp-5)' }}>הכסף שלי</h1>
          {children}
        </Card>
        <p style={{ textAlign: 'center', marginBlockStart: 'var(--sp-4)', fontSize: '0.8125rem' }}>
          <Link to="/privacy">מדיניות פרטיות</Link>
        </p>
      </div>
    </div>
  );
}

type ShowToast = (variant: 'success' | 'info' | 'error' | 'warning', message: string) => void;
type AsyncAuthAction<Args extends unknown[]> = (
  ...args: Args
) => Promise<{ ok: true } | { ok: false; error: AuthError }>;

interface SignInFormProps {
  signInWithPassword: AsyncAuthAction<[string, string]>;
  signInWithGoogle: AsyncAuthAction<[]>;
  sendPasswordReset: AsyncAuthAction<[string]>;
  showToast: ShowToast;
}

function SignInForm({
  signInWithPassword,
  signInWithGoogle,
  sendPasswordReset,
  showToast,
}: SignInFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const busy = submitting || googleLoading || resetLoading;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setFormError(null);
    setSubmitting(true);

    const result = await signInWithPassword(email, password);
    // הסיסמה לא נשמרת ב-state מעבר לזמן הנדרש להגשה — מנקים מיד אחרי הקריאה.
    setPassword('');

    if (!result.ok) {
      setFormError(mapAuthErrorToHebrew(result.error));
    }

    setSubmitting(false);
  }

  async function handleGoogle() {
    if (busy) return;
    setFormError(null);
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    if (!result.ok) {
      showToast('error', 'ההתחברות עם Google אינה זמינה כרגע. השתמש באימייל וסיסמה.');
    }
    setGoogleLoading(false);
  }

  async function handleForgotPassword() {
    if (busy) return;
    if (!email) {
      setFormError('יש להזין אימייל כדי לשלוח קישור לאיפוס סיסמה.');
      return;
    }
    setFormError(null);
    setResetLoading(true);
    const result = await sendPasswordReset(email);
    if (result.ok) {
      showToast('success', 'שלחנו קישור לאיפוס הסיסמה לאימייל שלך');
    } else {
      setFormError(mapAuthErrorToHebrew(result.error));
    }
    setResetLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting || undefined}>
      <Field
        label="אימייל"
        type="email"
        autoComplete="email"
        dir="ltr"
        style={{ textAlign: 'start' }}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <Field
        label="סיסמה"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={formError ?? undefined}
        required
      />

      <div style={{ marginBlockEnd: 'var(--sp-4)', textAlign: 'end' }}>
        <Button
          type="button"
          variant="ghost"
          onClick={handleForgotPassword}
          loading={resetLoading}
          disabled={busy && !resetLoading}
        >
          שכחת סיסמה?
        </Button>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={submitting}
        disabled={busy && !submitting}
        style={{ inlineSize: '100%', marginBlockEnd: 'var(--sp-4)' }}
      >
        התחברות
      </Button>

      <GoogleButton onClick={handleGoogle} loading={googleLoading} disabled={busy && !googleLoading} />
    </form>
  );
}

interface SignUpFormProps {
  signUpWithPassword: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<{ ok: true } | { ok: false; error: AuthError }>;
  signInWithGoogle: AsyncAuthAction<[]>;
  showToast: ShowToast;
  onSwitchToSignIn: () => void;
}

function SignUpForm({
  signUpWithPassword,
  signInWithGoogle,
  showToast,
  onSwitchToSignIn,
}: SignUpFormProps) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const busy = submitting || googleLoading;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setFormError(null);
    setPasswordError(null);

    if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError('הסיסמה חייבת להכיל לפחות 8 תווים');
      return;
    }

    setSubmitting(true);
    const result = await signUpWithPassword(email, password, displayName);
    // הסיסמה לא נשמרת ב-state מעבר לזמן הנדרש להגשה — מנקים מיד אחרי הקריאה.
    setPassword('');

    if (!result.ok) {
      const hebrewMessage = mapAuthErrorToHebrew(result.error);
      if (isAlreadyRegisteredError(result.error)) {
        setFormError(hebrewMessage);
        onSwitchToSignIn();
      } else {
        setFormError(hebrewMessage);
      }
      setSubmitting(false);
      return;
    }

    setSuccess(true);
    setSubmitting(false);
  }

  async function handleGoogle() {
    if (busy) return;
    setFormError(null);
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    if (!result.ok) {
      showToast('error', 'ההתחברות עם Google אינה זמינה כרגע. השתמש באימייל וסיסמה.');
    }
    setGoogleLoading(false);
  }

  if (success) {
    return (
      <p role="status" style={{ color: 'var(--success)' }}>
        שלחנו קישור אישור לאימייל שלך. יש לאשר לפני ההתחברות.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting || undefined}>
      <Field
        label="שם"
        type="text"
        autoComplete="name"
        value={displayName}
        onChange={(event) => setDisplayName(event.target.value)}
        required
      />
      <Field
        label="אימייל"
        type="email"
        autoComplete="email"
        dir="ltr"
        style={{ textAlign: 'start' }}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <Field
        label="סיסמה"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={passwordError ?? formError ?? undefined}
        hint={passwordError || formError ? undefined : 'לפחות 8 תווים'}
        required
        minLength={MIN_PASSWORD_LENGTH}
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={submitting}
        disabled={busy && !submitting}
        style={{ inlineSize: '100%', marginBlockEnd: 'var(--sp-4)', marginBlockStart: 'var(--sp-2)' }}
      >
        הרשמה
      </Button>

      <GoogleButton onClick={handleGoogle} loading={googleLoading} disabled={busy && !googleLoading} />
    </form>
  );
}

function RecoveryForm({
  updatePassword,
}: {
  updatePassword: AsyncAuthAction<[string]>;
}) {
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError(null);

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError('הסיסמה חייבת להכיל לפחות 8 תווים');
      return;
    }

    setSubmitting(true);
    const result = await updatePassword(newPassword);
    // הסיסמה לא נשמרת ב-state מעבר לזמן הנדרש להגשה — מנקים מיד אחרי הקריאה.
    setNewPassword('');

    if (!result.ok) {
      setError(mapAuthErrorToHebrew(result.error));
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    showToast('success', 'הסיסמה עודכנה');
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting || undefined}>
      <p style={{ color: 'var(--text-muted)' }}>יש להזין סיסמה חדשה כדי להשלים את שחזור החשבון.</p>
      <Field
        label="סיסמה חדשה"
        type="password"
        autoComplete="new-password"
        value={newPassword}
        onChange={(event) => setNewPassword(event.target.value)}
        error={error ?? undefined}
        hint={error ? undefined : 'לפחות 8 תווים'}
        required
        minLength={MIN_PASSWORD_LENGTH}
      />
      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={submitting}
        disabled={submitting}
        style={{ inlineSize: '100%' }}
      >
        עדכון סיסמה
      </Button>
    </form>
  );
}

function GoogleButton({
  onClick,
  loading,
  disabled,
}: {
  onClick: () => void;
  loading: boolean;
  disabled: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="lg"
      onClick={onClick}
      loading={loading}
      disabled={disabled}
      style={{ inlineSize: '100%' }}
    >
      <GoogleIcon />
      <span>המשך עם Google</span>
    </Button>
  );
}
