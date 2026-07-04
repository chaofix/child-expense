/**
 * שכבת הגנה בסיסית (primitive) לתוכן שדורש התחברות: מציגה מחוון טעינה בזמן ה-bootstrap
 * הראשוני של ה-session, את מסך ההתחברות אם אין משתמש מחובר, ואחרת את children.
 *
 * חיווט ברמת הניתוב (redirect אחרי logout, החלפת מסלולים) יתבצע בהמשך ע"י סוכן ה-shell —
 * הרכיב הזה הוא רק ה-primitive הניתן לשימוש חוזר.
 */
import type { ReactNode } from 'react';
import { Spinner } from '../components/ds';
import { AuthPage } from '../routes/AuthPage';
import { useAuth } from './AuthProvider';

export function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minBlockSize: '100dvh',
          gap: 'var(--sp-3)',
        }}
      >
        <Spinner size="lg" label="טוען..." />
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>טוען...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return <>{children}</>;
}
