import { PERIOD_LABELS, type Period } from '../../lib';
import { Segmented } from '../ds';

export type KindFilter = 'all' | 'income' | 'expense';
export type PeriodFilter = 'all' | Period;

export interface HistoryFiltersProps {
  kind: KindFilter;
  onKindChange: (value: KindFilter) => void;
  period: PeriodFilter;
  onPeriodChange: (value: PeriodFilter) => void;
}

const KIND_OPTIONS: { value: KindFilter; label: string }[] = [
  { value: 'all', label: 'הכל' },
  { value: 'income', label: 'הכנסות' },
  { value: 'expense', label: 'הוצאות' },
];

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: 'all', label: 'הכל' },
  { value: 'daily', label: PERIOD_LABELS.daily },
  { value: 'weekly', label: PERIOD_LABELS.weekly },
  { value: 'monthly', label: PERIOD_LABELS.monthly },
];

/** Kind + period filter row for the history list. Wraps on narrow viewports. */
export function HistoryFilters({ kind, onKindChange, period, onPeriodChange }: HistoryFiltersProps) {
  return (
    <div className="history-filters">
      <div className="history-filters__group">
        <span className="history-filters__label">סוג תנועה</span>
        <Segmented
          label="סינון לפי סוג תנועה"
          value={kind}
          onChange={(value) => onKindChange(value as KindFilter)}
          options={KIND_OPTIONS}
        />
      </div>
      <div className="history-filters__group">
        <span className="history-filters__label">טווח זמן</span>
        <Segmented
          label="סינון לפי טווח זמן"
          value={period}
          onChange={(value) => onPeriodChange(value as PeriodFilter)}
          options={PERIOD_OPTIONS}
        />
      </div>
    </div>
  );
}
