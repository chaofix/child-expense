import { Card, Skeleton } from '../ds';

export type SummaryCardTone = 'success' | 'danger' | 'neutral';

export interface SummaryCardProps {
  label: string;
  /** Pre-formatted amount (via formatILS), or undefined while loading. */
  value: string | undefined;
  tone: SummaryCardTone;
  /** Accessible name for the total, e.g. "סך הכנסות (שבועי): 120 ש״ח". */
  ariaLabel: string;
  loading: boolean;
}

/**
 * Single summary tile used on the home overview: a label + a large amount,
 * colored by tone (success/danger/neutral). Shows a Skeleton in place of the
 * amount while the summary is loading.
 */
export function SummaryCard({ label, value, tone, ariaLabel, loading }: SummaryCardProps) {
  const classNames = ['home-summary-card', `home-summary-card--${tone}`].join(' ');

  return (
    <Card className={classNames} padding="md">
      <p className="home-summary-card__label">{label}</p>
      {loading || value === undefined ? (
        <Skeleton height="2.25rem" width="70%" />
      ) : (
        <p className="home-summary-card__value" aria-label={ariaLabel}>
          {value}
        </p>
      )}
    </Card>
  );
}
