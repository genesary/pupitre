import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { THEME_TOKENS, cn } from './utils';

describe('cn', () => {
  it('lets a later class win over an earlier one of the same utility', () => {
    expect(cn('p-6', 'p-2')).toBe('p-2');
    expect(cn('px-8.5 py-4.25', 'p-2')).toBe('p-2');
  });

  it.each([
    ['text-body text-ink', 'text-body text-ink'],
    ['text-ink text-body', 'text-ink text-body'],
    ['text-body', 'text-caption', 'text-caption'],
    ['border-thin border-line', 'border-thin border-line'],
    ['border border-thin', 'border-thin'],
    ['border-b-thin border-b-thick', 'border-b-thick'],
    ['rounded-card rounded-lg', 'rounded-lg'],
    ['shadow-card shadow-sm', 'shadow-sm'],
    ['shadow-card shadow-primary', 'shadow-card shadow-primary'],
    ['p-card p-2', 'p-2'],
    ['gap-compact gap-2', 'gap-2'],
    ['h-topbar h-view', 'h-view'],
    ['max-w-modal max-w-auth', 'max-w-auth'],
    ['z-modal z-toast', 'z-toast'],
    ['font-brand font-mono', 'font-mono'],
    ['font-brand font-bold', 'font-brand font-bold'],
    ['duration-fast duration-[400ms]', 'duration-[400ms]'],
    ['duration-[400ms] duration-slow', 'duration-slow'],
  ])('knows the theme tokens: %s', (...args) => {
    const expected = args.pop()!;
    expect(cn(...args)).toBe(expected);
  });
});

// Tailwind's own names: tailwind-merge knows them already.
const TAILWIND = {
  text: ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl', '9xl'],
  container: ['3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl'],
  font: ['sans', 'serif', 'mono'],
};

describe('THEME_TOKENS', () => {
  const tokens = readFileSync(resolve(__dirname, '../../../theme/tokens.css'), 'utf8');
  const names = (namespace: string) =>
    [...tokens.matchAll(new RegExp(`--${namespace}-([a-z0-9-]+)\\s*:`, 'g'))]
      .map((match) => match[1]!)
      .filter((name) => !name.includes('--') && name !== '*');

  it.each([
    ['text', THEME_TOKENS.text, TAILWIND.text],
    ['spacing', THEME_TOKENS.spacing, []],
    ['radius', THEME_TOKENS.radius, []],
    ['shadow', THEME_TOKENS.shadow, []],
    ['container', THEME_TOKENS.container, TAILWIND.container],
    ['border-width', THEME_TOKENS.borderWidth, []],
    ['height', THEME_TOKENS.height, []],
    ['min-height', THEME_TOKENS.minHeight, []],
    ['max-height', THEME_TOKENS.maxHeight, []],
    ['z-index', THEME_TOKENS.zIndex, []],
    ['ease', THEME_TOKENS.ease, []],
    ['transition-duration', THEME_TOKENS.duration, []],
    ['font', THEME_TOKENS.font, [...TAILWIND.font, 'weight']],
  ])('lists every --%s-* token of tokens.css', (namespace, listed, tailwind) => {
    expect(names(namespace).length).toBeGreaterThan(0);
    const missing = names(namespace).filter(
      (name) => !listed.includes(name) && !tailwind.some((known) => name === known || name.startsWith(`${known}-`)),
    );
    expect(missing).toEqual([]);
  });
});
