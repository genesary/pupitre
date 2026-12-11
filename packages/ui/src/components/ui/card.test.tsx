import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from './card';

describe('Card', () => {
  it('lets the className of the caller override its default padding', () => {
    const { container } = render(<Card className="p-2" />);
    const card = container.firstElementChild!;
    expect(card).toHaveClass('p-2');
    expect(card).not.toHaveClass('py-12.75');
  });
});
