import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Primary action primitive — API parity with `@nexusworks/react`'s `Button`.
 * WCAG 2.1 AA: visible focus ring via `--forge-focus-ring`, and disables
 * pointer *and* keyboard activation identically when `isLoading` or
 * `disabled` via the native `disabled` attribute (not just a CSS/click guard).
 *
 * Usage:
 * ```html
 * <forge-button variant="primary" size="md" [isLoading]="saving" (buttonClick)="save()">
 *   Save changes
 * </forge-button>
 * ```
 */
@Component({
  selector: 'forge-button',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./button.component.css'],
  template: `
    <button
      [type]="type"
      class="forge-button"
      [ngClass]="['forge-button--' + variant, 'forge-button--' + size]"
      [disabled]="isDisabled"
      [attr.aria-busy]="isLoading || null"
      [attr.aria-disabled]="isDisabled || null"
      (click)="onClick($event)"
    >
      <span *ngIf="isLoading" class="forge-button__spinner" role="status" aria-label="Loading">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" opacity="0.25" />
          <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        </svg>
      </span>
      <span *ngIf="!isLoading && startIconTemplate" class="forge-button__icon" aria-hidden="true">
        <ng-content select="[slot=start-icon]"></ng-content>
      </span>
      <span [class.forge-button__label--hidden]="isLoading">
        <ng-content></ng-content>
      </span>
      <span *ngIf="!isLoading && endIconTemplate" class="forge-button__icon" aria-hidden="true">
        <ng-content select="[slot=end-icon]"></ng-content>
      </span>
    </button>
  `,
})
export class ButtonComponent {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() isLoading = false;
  @Input() disabled = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';

  /** Set to true when projecting content into the `start-icon` slot. */
  @Input() startIconTemplate = false;
  /** Set to true when projecting content into the `end-icon` slot. */
  @Input() endIconTemplate = false;

  get isDisabled(): boolean {
    return this.disabled || this.isLoading;
  }

  onClick(event: MouseEvent): void {
    if (this.isDisabled) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
}
