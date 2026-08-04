import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders label text', () => {
    render(<Badge>Live</Badge>);
    expect(screen.getByText('Live')).toBeInTheDocument();
  });

  it('applies tone and size classes', () => {
    const { container } = render(
      <Badge tone="success" size="sm">
        Ready
      </Badge>,
    );
    const el = container.firstChild as HTMLElement;
    expect(el.className).toContain('nw-badge--success');
    expect(el.className).toContain('nw-badge--sm');
  });
});
