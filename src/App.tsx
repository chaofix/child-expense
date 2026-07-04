import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineBanner } from './components/OfflineBanner';
import { ToastProvider } from './components/ds/Toast';
import { AppShell } from './components/shell/AppShell';
import { AuthRoute } from './components/shell/AuthRoute';
import { RequireAuth } from './components/shell/RequireAuth';
import { AddPage } from './routes/AddPage';
import { DevDs } from './routes/DevDs';
import { HistoryPage } from './routes/HistoryPage';
import { HomePage } from './routes/HomePage';
import { PrivacyPage } from './routes/PrivacyPage';
import { SettingsPage } from './routes/SettingsPage';
import { ThemeProvider } from './theme/ThemeProvider';
import './styles/app.css';

/**
 * שכבת ה-providers וה-routing של האפליקציה (M-23 + M-24 + M-40 + M-41):
 * ThemeProvider > ToastProvider > AuthProvider > HashRouter > מסלולים, הכול
 * עטוף ב-ErrorBoundary יחיד ברמה העליונה (בתוך ה-providers, כדי שה-DS/theme
 * עדיין פעילים אם מסך השגיאה מוצג) ו-OfflineBanner גלובלי מעל המסלולים.
 *
 * /auth ו-/privacy הם מסלולים עצמאיים (ללא ה-shell) ופתוחים גם למי שאינו
 * מחובר. AuthRoute מפנה אוטומטית ל-/home אם המשתמש כבר מחובר, חוץ ממצב שחזור
 * סיסמה. שאר המסלולים מוגנים ע"י RequireAuth ומרונדרים בתוך AppShell (כותרת,
 * ניווט, פוטר).
 */
function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <ErrorBoundary>
            <HashRouter>
              <OfflineBanner />
              <Routes>
                <Route path="/auth" element={<AuthRoute />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route
                  element={
                    <RequireAuth>
                      <AppShell />
                    </RequireAuth>
                  }
                >
                  <Route path="/home" element={<HomePage />} />
                  <Route path="/add" element={<AddPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/dev/ds" element={<DevDs />} />
                </Route>
                <Route path="*" element={<Navigate to="/home" replace />} />
              </Routes>
            </HashRouter>
          </ErrorBoundary>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
