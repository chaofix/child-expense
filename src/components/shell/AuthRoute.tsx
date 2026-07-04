/**
 * M-24 — עוטף את מסלול /auth: אם כבר יש משתמש מחובר מפנה ל-/home, חוץ ממצב
 * recoveryMode (שחזור סיסמה) שבו יש לרנדר את AuthPage כדי להציג את טופס הסיסמה
 * החדשה גם למשתמש שכבר "מחובר" בפועל בזמן זרימת השחזור.
 */
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';
import { AuthPage } from '../../routes/AuthPage';

export function AuthRoute() {
  const { user, recoveryMode } = useAuth();

  if (user && !recoveryMode) {
    return <Navigate to="/home" replace />;
  }

  return <AuthPage />;
}
