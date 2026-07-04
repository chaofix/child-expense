import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import { ToastProvider } from './components/ds/Toast';
import { AppShell } from './components/shell/AppShell';
import { AuthRoute } from './components/shell/AuthRoute';
import { RequireAuth } from './components/shell/RequireAuth';
import { AddPage } from './routes/AddPage';
import { DevDs } from './routes/DevDs';
import { HistoryPage } from './routes/HistoryPage';
import { HomePage } from './routes/HomePage';
import { SettingsPage } from './routes/SettingsPage';
import { ThemeProvider } from './theme/ThemeProvider';

/**
 * שכבת ה-providers וה-routing של האפליקציה (M-23 + M-24):
 * ThemeProvider > ToastProvider > AuthProvider > HashRouter > מסלולים.
 *
 * /auth הוא מסלול עצמאי (ללא ה-shell) — AuthRoute מפנה אוטומטית ל-/home אם
 * המשתמש כבר מחובר, חוץ ממצב שחזור סיסמה. שאר המסלולים מוגנים ע"י RequireAuth
 * ומרונדרים בתוך AppShell (כותרת, ניווט, פוטר).
 */
function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <HashRouter>
            <Routes>
              <Route path="/auth" element={<AuthRoute />} />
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
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
