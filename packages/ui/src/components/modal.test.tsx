import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Modal } from './modal';

function renderModal(props: { overlayClassName?: string; contentClassName?: string }) {
  render(
    <Modal open onOpenChange={() => {}} title="Titre" {...props}>
      <p>Contenu</p>
    </Modal>,
  );
  return screen.getByRole('dialog');
}

describe('Modal', () => {
  afterEach(() => document.head.querySelectorAll('style[data-test]').forEach((style) => style.remove()));

  it('names each node with a data-slot', () => {
    const content = renderModal({});
    expect(content).toHaveAttribute('data-slot', 'modal-content');
    expect(content.parentElement).toHaveAttribute('data-slot', 'modal-overlay');
    expect(screen.getByText('Titre')).toHaveAttribute('data-slot', 'modal-title');
  });

  it('lets contentClassName override the default padding', () => {
    const content = renderModal({ contentClassName: 'p-2' });
    expect(content).toHaveClass('p-2');
    expect(content).not.toHaveClass('p-card');
    expect(content).toHaveClass('bg-surface-card');
  });

  it('is restyled by a theme stylesheet on its data-slot, without a prop', () => {
    const style = document.createElement('style');
    style.dataset.test = '';
    style.textContent = '[data-slot=modal-overlay] { background-color: rgb(1, 2, 3); }';
    document.head.append(style);
    const content = renderModal({});
    expect(getComputedStyle(content.parentElement!).backgroundColor).toBe('rgb(1, 2, 3)');
  });
});
