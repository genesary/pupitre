import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Dialog, DialogContent, DialogTitle } from './dialog';

describe('Dialog', () => {
  it('is restyled by a theme stylesheet on [data-slot=dialog-overlay], without a prop', () => {
    const style = document.createElement('style');
    style.textContent = '[data-slot=dialog-overlay] { background-color: rgb(1, 2, 3); }';
    document.head.append(style);
    render(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Titre</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    const overlay = document.querySelector('[data-slot=dialog-overlay]')!;
    expect(screen.getByRole('dialog')).toHaveAttribute('data-slot', 'dialog-content');
    expect(getComputedStyle(overlay).backgroundColor).toBe('rgb(1, 2, 3)');
    style.remove();
  });
});
