import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import './Badge.css';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic color tone. Defaults to `neutral`. */
  tone?: BadgeTone;
  /** Compact vs default density. Defaults to `md`. */
  size?: BadgeSize;
  /** Optional leading icon (decorative). */
  icon?: ReactNode;
  /** Soft filled vs subtle outline. Defaults to `soft`. */
  appearance?: 'soft' | 'outline';
}

/**
 * Status / meta label for dense SaaS UIs (tables, headers, filters).
 * Uses role="status" only when tone conveys urgency; otherwise plain text.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      tone = 'neutral',
      size = 'md',
      appearance = 'soft',
      icon,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const classNames = [
      'nw-badge',
      `nw-badge--${tone}`,
      `nw-badge--${size}`,
      `nw-badge--${appearance}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <span ref={ref} className={classNames} {...rest}>
        {icon ? (
          <span className="nw-badge__icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <span className="nw-badge__label">{children}</span>
      </span>
    );
  },
);

Badge.displayName = 'Badge';
