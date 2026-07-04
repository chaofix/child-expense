/**
 * M-32 — מסך היסטוריית תנועות (מסלול /history): רשימת כל ההכנסות וההוצאות של
 * המשתמש המחובר, מהחדש לישן, עם סינון לפי סוג תנועה וטווח זמן, עריכה/מחיקה
 * לכל תנועה, ודפדוף בעמודים של 50.
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DeleteConfirmModal } from '../components/history/DeleteConfirmModal';
import { EditTransactionModal } from '../components/history/EditTransactionModal';
import { HistoryFilters, type KindFilter, type PeriodFilter } from '../components/history/HistoryFilters';
import { TransactionItem } from '../components/history/TransactionItem';
import { Button, Skeleton } from '../components/ds';
import { useToast } from '../components/ds/Toast';
import { listTransactions, type Transaction } from '../lib';
import '../styles/history.css';

const PAGE_SIZE = 50;

type LoadState = 'loading' | 'error' | 'ready';

/** Hebrew empty-state message, tailored to which filters are currently active. */
function buildEmptyMessage(kind: KindFilter, period: PeriodFilter): string {
  if (kind === 'all' && period === 'all') {
    return 'לא נמצאו תנועות.';
  }
  return 'לא נמצאו תנועות התואמות את הסינון שנבחר.';
}

export function HistoryPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [error, setError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);

  const handleKindChange = useCallback((value: KindFilter) => {
    setKindFilter(value);
  }, []);

  const handlePeriodChange = useCallback((value: PeriodFilter) => {
    setPeriodFilter(value);
  }, []);

  const handleRetry = useCallback(() => {
    setRetryToken((token) => token + 1);
  }, []);

  // טעינה ראשונית / טעינה חוזרת בכל שינוי סינון או לחיצה על "נסה שוב".
  // דגל ignore מונע החלת תשובה "מיושנת" אם המשתמש החליף סינון לפני שהבקשה הקודמת חזרה.
  useEffect(() => {
    let ignore = false;

    setState('loading');
    setError('');

    listTransactions({
      kind: kindFilter === 'all' ? undefined : kindFilter,
      period: periodFilter === 'all' ? undefined : periodFilter,
      limit: PAGE_SIZE,
      offset: 0,
    }).then((result) => {
      if (ignore) return;

      if (result.ok) {
        setTransactions(result.data);
        setHasMore(result.data.length === PAGE_SIZE);
        setState('ready');
      } else {
        setError(result.error);
        setState('error');
      }
    });

    return () => {
      ignore = true;
    };
  }, [kindFilter, periodFilter, retryToken]);

  async function handleLoadMore() {
    setLoadingMore(true);

    const result = await listTransactions({
      kind: kindFilter === 'all' ? undefined : kindFilter,
      period: periodFilter === 'all' ? undefined : periodFilter,
      limit: PAGE_SIZE,
      offset: transactions.length,
    });

    setLoadingMore(false);

    if (!result.ok) {
      showToast('error', result.error);
      return;
    }

    setTransactions((current) => [...current, ...result.data]);
    setHasMore(result.data.length === PAGE_SIZE);
  }

  function handleTransactionUpdated(updated: Transaction) {
    setTransactions((current) => current.map((t) => (t.id === updated.id ? updated : t)));
    setEditingTransaction(null);
    showToast('success', 'התנועה עודכנה');
  }

  function handleTransactionDeleted(id: string) {
    setTransactions((current) => current.filter((t) => t.id !== id));
    setDeletingTransaction(null);
    showToast('success', 'התנועה נמחקה');
  }

  const isLoading = state === 'loading';
  const isEmpty = state === 'ready' && transactions.length === 0;

  return (
    <div className="history-page">
      <h1>היסטוריית תנועות</h1>

      <HistoryFilters
        kind={kindFilter}
        onKindChange={handleKindChange}
        period={periodFilter}
        onPeriodChange={handlePeriodChange}
      />

      {state === 'error' ? (
        <div className="history-error" role="alert">
          <p className="history-error__message">{error}</p>
          <Button variant="ghost" onClick={handleRetry}>
            נסה שוב
          </Button>
        </div>
      ) : isLoading ? (
        <ul className="history-list" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <li className="history-item" key={index}>
              <div className="history-item__skeleton-card">
                <Skeleton height="20px" width="30%" />
                <Skeleton height="16px" width="60%" />
                <Skeleton height="14px" width="45%" />
              </div>
            </li>
          ))}
        </ul>
      ) : isEmpty ? (
        <div className="history-empty">
          <p>{buildEmptyMessage(kindFilter, periodFilter)}</p>
          <Button variant="primary" onClick={() => navigate('/add')}>
            להוספת תנועה
          </Button>
        </div>
      ) : (
        <>
          <ul className="history-list">
            {transactions.map((transaction) => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                onEdit={setEditingTransaction}
                onDelete={setDeletingTransaction}
              />
            ))}
          </ul>

          {hasMore ? (
            <div className="history-load-more">
              <Button variant="ghost" onClick={() => void handleLoadMore()} loading={loadingMore}>
                טעינת עוד
              </Button>
            </div>
          ) : null}
        </>
      )}

      <EditTransactionModal
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSaved={handleTransactionUpdated}
        onError={(message) => showToast('error', message)}
      />

      <DeleteConfirmModal
        transaction={deletingTransaction}
        onClose={() => setDeletingTransaction(null)}
        onDeleted={handleTransactionDeleted}
        onError={(message) => showToast('error', message)}
      />
    </div>
  );
}
