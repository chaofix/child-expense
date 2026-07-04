/**
 * M-24 — שומר ניתוב: בזמן ה-bootstrap הראשוני של ה-session מציג מחוון טעינה
 * במסך מלא; אם אין משתמש מחובר מפנה ל-/auth; אחרת מרנדר את children (ה-shell
 * ומסלולי התוכן שבתוכו).
 */
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';
import { Spinner } from '../ds';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="shell-fullscreen-center">
        <Spinner size="lg" label="טוען..." />
        <p className="shell-fullscreen-center__text">טוען...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}
