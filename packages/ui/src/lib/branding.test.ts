import { describe, expect, it } from 'vitest';

import { branding, configureBranding } from './branding';

describe('branding', () => {
  it('keeps pupitre by default and merges a fork’s overrides', () => {
    expect(branding().name).toBe('pupitre');
    configureBranding({ name: 'acme', categoryIcons: { linux: '🐧' } });
    configureBranding({ categoryIcons: { docker: '📦' } });
    expect(branding()).toMatchObject({
      name: 'acme',
      mascotSrc: '/pioupitre.png',
      categoryIcons: { linux: '🐧', docker: '📦' },
    });
  });
});
