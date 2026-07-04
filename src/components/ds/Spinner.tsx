export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps {
  size?: SpinnerSize;
  /** Optional visible/AT label. When omitted the spinner stays fully decorative. */
  label?: string;
  className?: string;
}

/**
 * Decorative loading spinner. Purely visual by default (aria-hidden);
 * pass `label` to expose accessible loading text alongside it.
 */
export function Spinner({ size = 'md', label, className }: SpinnerProps) {
  const classNames = ['ds-spinner', `ds-spinner--${size}`, className].filter(Boolean).join(' ');

  return (
    <span className="ds-spinner-wrap">
      <svg
        className={classNames}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle
          className="ds-spinner__track"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="ds-spinner__head"
          d="M12 2a10 10 0 0 1 10 10"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {label ? <span className="visually-hidden">{label}</span> : null}
    </span>
  );
}
