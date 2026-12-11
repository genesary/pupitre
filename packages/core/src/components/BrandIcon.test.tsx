import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BrandIcon } from './BrandIcon';

describe('BrandIcon', () => {
  it('hides the icon from screen readers', () => {
    const { container } = render(
      <button>
        <BrandIcon name="close" /> Retirer le filtre
      </button>,
    );
    const icon = container.querySelector('[data-slot="brand-icon"]')!;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.textContent).toBe('✕');
  });

  it('shows a glyph read elsewhere', () => {
    const { container } = render(<BrandIcon glyph="⎈" />);
    expect(container.textContent).toBe('⎈');
  });

  it('draws a line icon of the table as an svg, not as text', () => {
    const { container } = render(<BrandIcon name="lock" />);
    expect(container.querySelector('[data-slot="brand-icon"] > svg')).not.toBeNull();
    expect(container.textContent).toBe('');
  });

  it('shows a line icon named by a glyph, and text for any other value', () => {
    const { container: line } = render(<BrandIcon glyph="line:shield" />);
    expect(line.querySelector('svg')).not.toBeNull();
    const { container: unknown } = render(<BrandIcon glyph="line:nope" />);
    expect(unknown.querySelector('svg')).toBeNull();
  });
});
