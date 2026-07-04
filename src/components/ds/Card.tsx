import type { HTMLAttributes } from 'react';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
}

/** Surface container: rounded corners, soft elevation, themeable background. */
export function Card({ padding = 'md', className, children, ...rest }: CardProps) {
  const classNames = ['ds-card', `ds-card--padding-${padding}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classNames} {...rest}>
      {children}
    </div>
  );
}
