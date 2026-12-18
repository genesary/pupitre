import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { Breadcrumb } from './Breadcrumb';

function draw(items: Parameters<typeof Breadcrumb>[0]['items']) {
  return render(
    <MemoryRouter>
      <Breadcrumb items={items} />
    </MemoryRouter>,
  );
}

describe('Breadcrumb', () => {
  it('starts with a home link to the catalogue', () => {
    draw([{ label: 'Mes cours' }]);
    expect(screen.getByRole('link', { name: 'Accueil' }).getAttribute('href')).toBe('/courses');
  });

  it('links the pages above and marks the current page', () => {
    draw([{ label: 'Mes parcours', to: '/my-paths' }, { label: 'Parcours DevOps' }]);
    const nav = screen.getByRole('navigation', { name: "Fil d'Ariane" });
    expect(screen.getByRole('link', { name: 'Mes parcours' }).getAttribute('href')).toBe('/my-paths');
    expect(screen.getByText('Parcours DevOps').getAttribute('aria-current')).toBe('page');
    expect(nav.textContent).toBe('›Mes parcours›Parcours DevOps');
  });

  it('never links the current page', () => {
    draw([{ label: 'Catalogue', to: '/courses' }]);
    expect(screen.queryByRole('link', { name: 'Catalogue' })).toBeNull();
  });
});
