import { describe, expect, it } from 'vitest';

import { brandIcon, branding, configureBranding, iconOf, isBranded } from './branding';

describe('branding', () => {
  it('keeps pupitre by default and merges a fork’s overrides', () => {
    expect(branding().name).toBe('pupitre');
    expect(brandIcon('badge')).toBe('line:award');
    expect(isBranded('badge')).toBe(false);

    configureBranding({ name: 'acme', icons: { badge: '🎖️' } });
    configureBranding({ icons: { 'category.my-topic': '🚀' } });

    expect(branding()).toMatchObject({ name: 'acme', mascotSrc: '/pioupitre.png' });
    expect(brandIcon('badge')).toBe('🎖️');
    expect(isBranded('badge')).toBe(true);
    expect(iconOf('category.my-topic')).toBe('🚀');
    expect(iconOf('category.linux')).toBe('line:terminal');
    expect(iconOf('category.unknown')).toBeUndefined();
  });
});
