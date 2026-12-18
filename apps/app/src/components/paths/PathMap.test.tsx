import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import type { MyPath, ProgressStatus } from '@pupitre/core/lib/api-types';
import { PathMap } from '@/components/paths/PathMap';

function path(...statuses: ProgressStatus[]): MyPath {
  return {
    slug: 'parcours',
    title: 'Parcours',
    enrolledAt: '2026-01-01T00:00:00Z',
    courses: statuses.map((status, i) => ({ slug: `cours-${i + 1}`, status })),
  };
}

function draw(p: MyPath) {
  return render(
    <MemoryRouter>
      <PathMap path={p} />
    </MemoryRouter>,
  ).container;
}

describe('PathMap', () => {
  it('draws the check of a completed step and the padlock of a locked one in SVG', () => {
    const map = draw(path('completed', 'available', 'locked'));
    // BrandIcon's HTML span is not drawn inside an SVG: no step uses it.
    expect(map.querySelector('[data-slot="brand-icon"]')).toBeNull();
    expect([...map.querySelectorAll('text')].some((t) => t.textContent === '✓')).toBe(true);
    expect(map.querySelectorAll('svg svg')).toHaveLength(1);
  });

  it('cheers at the start of the path', () => {
    const map = draw(path('available', 'locked'));
    expect(map.querySelector('.path-bird')).not.toBeNull();
    expect(map.querySelector('.path-bubble')?.textContent).toBe("C'est parti !");
  });

  it('says nothing along the way, and cheers at the end', () => {
    expect(draw(path('completed', 'available')).querySelector('.path-bubble')).toBeNull();
    expect(draw(path('completed', 'completed')).querySelector('.path-bubble')?.textContent).toBe('Bravo !');
  });

  it('hides the mascot from screen readers', () => {
    const map = draw(path('available'));
    expect(map.querySelector('.path-bird')?.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
