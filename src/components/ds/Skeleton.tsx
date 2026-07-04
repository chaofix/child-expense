export interface SkeletonProps {
  /** Inline-axis size, e.g. "100%" or "120px". */
  width?: string;
  /** Block-axis size, e.g. "16px". */
  height?: string;
  radius?: 'sm' | 'default' | 'lg' | 'pill';
  className?: string;
}

const RADIUS_VAR: Record<NonNullable<SkeletonProps['radius']>, string> = {
  sm: 'var(--radius-sm)',
  default: 'var(--radius)',
  lg: 'var(--radius-lg)',
  pill: 'var(--radius-pill)',
};

/**
 * Placeholder block with a pulse animation for loading content.
 * Animation is disabled automatically under prefers-reduced-motion (see index.css).
 */
export function Skeleton({ width = '100%', height = '16px', radius = 'default', className }: SkeletonProps) {
  const classNames = ['ds-skeleton', className].filter(Boolean).join(' ');

  return (
    <span
      className={classNames}
      style={{ inlineSize: width, blockSize: height, borderRadius: RADIUS_VAR[radius] }}
      aria-hidden="true"
    />
  );
}
