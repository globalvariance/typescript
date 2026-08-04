import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. Defaults to `primary`. */
  variant?: ButtonVariant;
  /** Size scale. Defaults to `md`. */
  size?: ButtonSize;
  /** Shows a spinner and disables interaction, while preserving layout width. */
  isLoading?: boolean;
  /** Icon rendered before the label. */
  startIcon?: ReactNode;
  /** Icon rendered after the label. */
  endIcon?: ReactNode;
}

/**
 * Primary action primitive. WCAG 2.1 AA: meets 4.5:1 text contrast for all
 * variants, exposes a visible focus ring via `--forge-focus-ring`, and
 * disables pointer *and* keyboard activation identically when `isLoading`
 * or `disabled` (a common a11y gap: many implementations only block clicks).
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      startIcon,
      endIcon,
      disabled,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={rest.type ?? 'button'}
        className={['forge-button', `forge-button--${variant}`, `forge-button--${size}`, className]
          .filter(Boolean)
          .join(' ')}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        aria-disabled={isDisabled || undefined}
        {...rest}
      >
        {isLoading && (
          <span className="forge-button__spinner" role="status" aria-label="Loading">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
              <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
        )}
        {!isLoading && startIcon && (
          <span className="forge-button__icon" aria-hidden="true">
            {startIcon}
          </span>
        )}
        <span className={isLoading ? 'forge-button__label--hidden' : undefined}>{children}</span>
        {!isLoading && endIcon && (
          <span className="forge-button__icon" aria-hidden="true">
            {endIcon}
          </span>
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';
