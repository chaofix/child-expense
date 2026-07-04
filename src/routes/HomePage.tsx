/**
 * M-30 — מסך הבית (מסלול /home): סקירה כללית של הכנסות/הוצאות/מאזן לתקופה נבחרת,
 * עם בקרת תקופה (יומי/שבועי/חודשי) וקריאה-לפעולה ראשית להוספת תנועה.
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Segmented } from '../components/ds';
import { SummaryCard } from '../components/home/SummaryCard';
import { formatILS, getSummary, PERIOD_LABELS, type Period, type TransactionSummary } from '../lib';
import '../styles/home.css';

const PERIOD_OPTIONS = (Object.entries(PERIOD_LABELS) as [Period, string][]).map(
  ([value, label]) => ({ value, label }),
);

type LoadState = 'loading' | 'error' | 'ready';

export function HomePage() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<Period>('daily');
  const [state, setState] = useState<LoadState>('loading');
  const [summary, setSummary] = useState<TransactionSummary | undefined>(undefined);
  const [error, setError] = useState<string>('');
  const [retryToken, setRetryToken] = useState(0);

  const handlePeriodChange = useCallback((value: string) => {
    setPeriod(value as Period);
  }, []);

  const handleRetry = useCallback(() => {
    setRetryToken((token) => token + 1);
  }, []);

  useEffect(() => {
    let ignore = false;

    setState('loading');

    getSummary(period).then((result) => {
      if (ignore) return;

      if (result.ok) {
        setSummary(result.data);
        setState('ready');
      } else {
        setError(result.error);
        setState('error');
      }
    });

    return () => {
      ignore = true;
    };
    // retryToken אינו נקרא בגוף האפקט — קיים רק כדי לאלץ ריצה חוזרת בלחיצה על "נסה שוב".
  }, [period, retryToken]);

  const periodLabel = PERIOD_LABELS[period];
  const isLoading = state === 'loading';
  const isEmpty = state === 'ready' && summary?.count === 0;

  return (
    <div className="home-page">
      <h1>סקירה כללית</h1>

      <div className="home-period-row">
        <Segmented
          label="בחירת תקופה"
          value={period}
          onChange={handlePeriodChange}
          options={PERIOD_OPTIONS}
        />
      </div>

      {state === 'error' ? (
        <div className="home-error" role="alert">
          <p className="home-error__message">{error}</p>
          <Button variant="ghost" onClick={handleRetry}>
            נסה שוב
          </Button>
        </div>
      ) : (
        <>
          <div className="home-summary-grid">
            <SummaryCard
              label="הכנסות"
              tone="success"
              loading={isLoading}
              value={summary ? formatILS(summary.income) : undefined}
              ariaLabel={`סך הכנסות (${periodLabel}): ${summary ? formatILS(summary.income) : ''}`}
            />
            <SummaryCard
              label="הוצאות"
              tone="danger"
              loading={isLoading}
              value={summary ? formatILS(summary.expense) : undefined}
              ariaLabel={`סך הוצאות (${periodLabel}): ${summary ? formatILS(summary.expense) : ''}`}
            />
          </div>

          <SummaryCard
            label="מאזן"
            tone={summary && summary.net < 0 ? 'danger' : 'success'}
            loading={isLoading}
            value={summary ? formatILS(summary.net) : undefined}
            ariaLabel={`מאזן (${periodLabel}): ${summary ? formatILS(summary.net) : ''}`}
          />

          {isEmpty ? (
            <div className="home-empty">
              <p>עוד אין תנועות בתקופה זו. הוסיפו את התנועה הראשונה!</p>
            </div>
          ) : null}
        </>
      )}

      <Button variant="primary" size="lg" className="home-cta" onClick={() => navigate('/add')}>
        הוספת תנועה +
      </Button>
    </div>
  );
}
