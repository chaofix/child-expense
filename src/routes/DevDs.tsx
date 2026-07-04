import { useState } from 'react';
import { Button } from '../components/ds/Button';
import { Card } from '../components/ds/Card';
import { Field, Select, TextArea } from '../components/ds/Field';
import { Modal } from '../components/ds/Modal';
import { Segmented } from '../components/ds/Segmented';
import { Skeleton } from '../components/ds/Skeleton';
import { Spinner } from '../components/ds/Spinner';
import { Tabs } from '../components/ds/Tabs';
import { useToast } from '../components/ds/Toast';
import { useTheme } from '../theme/ThemeProvider';

const CATEGORY_OPTIONS = [
  { value: 'food', label: 'מזון' },
  { value: 'toys', label: 'צעצועים' },
  { value: 'savings', label: 'חיסכון' },
];

const TAB_ITEMS = [
  { value: 'overview', label: 'סקירה', content: <p>תוכן לשונית הסקירה.</p> },
  { value: 'history', label: 'היסטוריה', content: <p>תוכן לשונית ההיסטוריה.</p> },
  { value: 'settings', label: 'הגדרות', content: <p>תוכן לשונית ההגדרות.</p> },
];

/** Sun icon (light theme indicator). Decorative — button carries the label. */
function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" width="20" height="20">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Moon icon (dark theme indicator). Decorative — button carries the label. */
function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" width="20" height="20">
      <path
        d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Kitchen-sink demo: renders every DS component in every state so the team
 * can visually verify tokens, theming, and RTL/LTR behavior in one place.
 * Reachable at #/dev/ds.
 */
export function DevDs() {
  const { theme, toggleTheme, dir, toggleDir } = useTheme();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState('food');
  const [period, setPeriod] = useState('week');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState('שדה זה הוא חובה');

  function handleLoadingDemo() {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  }

  return (
    <div style={{ padding: 'var(--sp-6)', maxWidth: '720px', margin: '0 auto' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBlockEnd: 'var(--sp-6)' }}>
        <h1>מטבח הרכיבים — Spider DS</h1>
        <div style={{ display: 'flex', gap: 'var(--sp-2)' }}>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'עבור לערכת נושא בהירה' : 'עבור לערכת נושא כהה'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleDir} aria-label="החלף כיוון">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" width="20" height="20">
              <path
                d="M4 7h16M4 17h16M8 3v4M16 17v4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </Button>
        </div>
      </header>

      <p style={{ color: 'var(--text-muted)' }}>
        ערכת נושא נוכחית: <strong>{theme === 'dark' ? 'כהה' : 'בהירה'}</strong> · כיוון:{' '}
        <strong>{dir === 'rtl' ? 'ימין לשמאל' : 'שמאל לימין'}</strong>
      </p>

      <section aria-labelledby="section-buttons" style={{ marginBlockStart: 'var(--sp-7)' }}>
        <h2 id="section-buttons">כפתורים</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', marginBlockEnd: 'var(--sp-4)' }}>
          <Button variant="primary">ראשי</Button>
          <Button variant="ghost">רפאים</Button>
          <Button variant="danger">סכנה</Button>
          <Button variant="success">הצלחה</Button>
          <Button variant="primary" disabled>
            מושבת
          </Button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--sp-3)', marginBlockEnd: 'var(--sp-4)' }}>
          <Button size="sm">קטן</Button>
          <Button size="md">בינוני</Button>
          <Button size="lg">גדול</Button>
          <Button size="icon" aria-label="הוספה">
            +
          </Button>
        </div>
        <div style={{ display: 'flex', gap: 'var(--sp-3)' }}>
          <Button loading={loading} onClick={handleLoadingDemo}>
            {loading ? 'טוען…' : 'הפעל טעינה'}
          </Button>
        </div>
      </section>

      <section aria-labelledby="section-fields" style={{ marginBlockStart: 'var(--sp-7)' }}>
        <h2 id="section-fields">שדות טופס</h2>
        <Field label="שם ההוצאה" placeholder="לדוגמה: גלידה" autoComplete="off" />
        <Field
          label="סכום"
          type="number"
          inputMode="decimal"
          placeholder="0"
          error={fieldError}
          autoComplete="off"
        />
        <Button variant="ghost" size="sm" onClick={() => setFieldError(fieldError ? '' : 'שדה זה הוא חובה')}>
          {fieldError ? 'נקה שגיאה' : 'הצג שגיאה'}
        </Button>
        <Select
          label="קטגוריה"
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          hint="בחר/י את הקטגוריה המתאימה."
        />
        <TextArea label="הערות" placeholder="הערות נוספות…" />
      </section>

      <section aria-labelledby="section-segmented" style={{ marginBlockStart: 'var(--sp-7)' }}>
        <h2 id="section-segmented">בקרת מקטעים</h2>
        <Segmented
          label="טווח זמן"
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'week', label: 'שבוע' },
            { value: 'month', label: 'חודש' },
            { value: 'year', label: 'שנה' },
          ]}
        />
      </section>

      <section aria-labelledby="section-tabs" style={{ marginBlockStart: 'var(--sp-7)' }}>
        <h2 id="section-tabs">לשוניות</h2>
        <Tabs items={TAB_ITEMS} value={activeTab} onChange={setActiveTab} label="דוגמת לשוניות" />
      </section>

      <section aria-labelledby="section-cards" style={{ marginBlockStart: 'var(--sp-7)' }}>
        <h2 id="section-cards">כרטיסים</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--sp-4)' }}>
          <Card padding="sm">כרטיס ריפוד קטן</Card>
          <Card padding="md">כרטיס ריפוד בינוני</Card>
          <Card padding="lg">כרטיס ריפוד גדול</Card>
        </div>
      </section>

      <section aria-labelledby="section-feedback" style={{ marginBlockStart: 'var(--sp-7)' }}>
        <h2 id="section-feedback">משוב</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', marginBlockEnd: 'var(--sp-4)' }}>
          <Button variant="success" onClick={() => showToast('success', 'הפעולה בוצעה בהצלחה!')}>
            הצג הודעת הצלחה
          </Button>
          <Button variant="ghost" onClick={() => showToast('info', 'זוהי הודעת מידע.')}>
            הצג הודעת מידע
          </Button>
          <Button variant="danger" onClick={() => showToast('error', 'אירעה שגיאה, נסה/י שוב.')}>
            הצג הודעת שגיאה
          </Button>
          <Button
            variant="ghost"
            onClick={() => showToast('warning', 'שים/י לב, יתרת החיסכון נמוכה.')}
          >
            הצג הודעת אזהרה
          </Button>
        </div>
        <Button onClick={() => setModalOpen(true)}>פתח חלונית מודלית</Button>
      </section>

      <section aria-labelledby="section-loaders" style={{ marginBlockStart: 'var(--sp-7)' }}>
        <h2 id="section-loaders">מחווני טעינה</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-4)', marginBlockEnd: 'var(--sp-4)' }}>
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" label="טוען נתונים" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)', maxWidth: '320px' }}>
          <Skeleton height="16px" width="80%" />
          <Skeleton height="16px" width="60%" />
          <Skeleton height="40px" radius="lg" />
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="אישור פעולה"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              ביטול
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              אישור
            </Button>
          </>
        }
      >
        <p>זוהי חלונית מודלית לדוגמה עם מלכודת פוקוס, נעילת גלילה, וסגירה ב-Escape או בלחיצה על הרקע.</p>
      </Modal>
    </div>
  );
}
