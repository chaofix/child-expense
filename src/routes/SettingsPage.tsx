/**
 * M-24 — מסך הגדרות (מסלול /settings). ניהול הגדרות משתמש:
 * - מראה (theme + direction)
 * - פרופיל (display_name, email, avatar)
 * - שיטות התחברות מקושרות
 * - התנתקות
 */
import { useState } from 'react';
import { useTheme } from '../theme/ThemeProvider';
import { useAuth } from '../auth/AuthProvider';
import { DeleteAccountModal } from '../components/settings/DeleteAccountModal';
import { Button, Card, Segmented } from '../components/ds';
import '../styles/settings.css';

export function SettingsPage() {
  const { theme, toggleTheme, dir, toggleDir } = useTheme();
  const { user, profile, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  // Map linked_providers to Hebrew labels
  const getProviderLabel = (provider: string): string => {
    const labels: Record<string, string> = {
      email: 'אימייל וסיסמה',
      google: 'Google',
    };
    return labels[provider] || provider;
  };

  const linkedProviders = profile?.linked_providers ?? ['email'];

  // Check icon inline SVG
  const CheckIcon = () => (
    <svg
      aria-hidden="true"
      className="settings-check-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );

  return (
    <div className="settings-page">
      <h1>הגדרות</h1>

      {/* מראה */}
      <Card className="settings-card">
        <h2>מראה</h2>

        {/* Theme toggle */}
        <div className="settings-section">
          <Segmented
            label="ערכת נושא"
            options={[
              { value: 'light', label: 'בהיר' },
              { value: 'dark', label: 'כהה' },
            ]}
            value={theme}
            onChange={(newTheme) => {
              if ((newTheme === 'light' || newTheme === 'dark') && newTheme !== theme) {
                toggleTheme();
              }
            }}
          />
        </div>

        {/* Direction toggle */}
        <div className="settings-section">
          <Segmented
            label="כיוון טקסט"
            options={[
              { value: 'rtl', label: 'עברית (RTL)' },
              { value: 'ltr', label: 'LTR' },
            ]}
            value={dir}
            onChange={(newDir) => {
              if ((newDir === 'rtl' || newDir === 'ltr') && newDir !== dir) {
                toggleDir();
              }
            }}
          />
        </div>
      </Card>

      {/* פרופיל */}
      <Card className="settings-card">
        <h2>פרופיל</h2>

        <div className="settings-profile">
          {profile?.avatar_url && (
            <img
              src={profile.avatar_url}
              alt=""
              className="settings-avatar"
            />
          )}
          <div className="settings-profile-info">
            <div className="settings-field">
              <div className="settings-label">שם</div>
              <div className="settings-value">{profile?.display_name ?? '—'}</div>
            </div>
            <div className="settings-field">
              <div className="settings-label">אימייל</div>
              <span className="settings-value" dir="ltr">
                {user?.email ?? '—'}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* שיטות התחברות מקושרות */}
      <Card className="settings-card">
        <h2>שיטות התחברות מקושרות</h2>

        <div className="settings-providers">
          {linkedProviders.map((provider) => (
            <div key={provider} className="settings-provider-row">
              <CheckIcon />
              <span>{getProviderLabel(provider)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* חשבון */}
      <Card className="settings-card">
        <h2>חשבון</h2>
        <Button
          type="button"
          variant="danger"
          className="settings-sign-out-btn"
          onClick={handleSignOut}
          loading={signingOut}
        >
          התנתקות
        </Button>

        <Button
          type="button"
          variant="danger"
          className="settings-sign-out-btn"
          onClick={() => setDeleteModalOpen(true)}
        >
          מחיקת החשבון והנתונים
        </Button>
      </Card>

      <DeleteAccountModal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} />
    </div>
  );
}
