import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Component } from '@angular/core';
import { ButtonComponent } from './button.component';

@Component({
  standalone: true,
  imports: [ButtonComponent],
  template: `<forge-button [variant]="variant" [isLoading]="isLoading" [disabled]="disabled" (click)="onClick()">
    Click me
  </forge-button>`,
})
class HostComponent {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger' = 'primary';
  isLoading = false;
  disabled = false;
  clicked = false;
  onClick() {
    this.clicked = true;
  }
}

describe('ButtonComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function getButton(): HTMLButtonElement {
    return fixture.debugElement.query(By.css('button')).nativeElement;
  }

  it('renders the projected label', () => {
    expect(getButton().textContent).toContain('Click me');
  });

  it('applies the variant and size CSS classes', () => {
    const button = getButton();
    expect(button.classList).toContain('forge-button--primary');
    expect(button.classList).toContain('forge-button--md');
  });

  it('disables the native button element when disabled is true', () => {
    host.disabled = true;
    fixture.detectChanges();
    expect(getButton().disabled).toBe(true);
  });

  it('disables the native button element when isLoading is true', () => {
    host.isLoading = true;
    fixture.detectChanges();
    const button = getButton();
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('shows a loading spinner with an accessible label when isLoading', () => {
    host.isLoading = true;
    fixture.detectChanges();
    const status = fixture.debugElement.query(By.css('[role="status"]'));
    expect(status.nativeElement.getAttribute('aria-label')).toBe('Loading');
  });
});
