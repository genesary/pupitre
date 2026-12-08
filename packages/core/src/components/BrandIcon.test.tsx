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
});
