# ADR 0001: UI theming, v1

- Status: Proposed
- Date: 2026-12-02

## Context

A fork of pupitre must be able to change its look (colours, fonts, sizes, radii, shadows, icons,
badges) without editing pupitre's code. A few values lived in a Tailwind theme
(`packages/ui/src/styles/pupitre/tokens.css`), but most were written by hand in the CSS and the
TypeScript sources (more than 600 colours, 450 font sizes, 400 spacings), where a theme could not
reach them.

This is a first, simple version. A fuller token system may follow in a later ADR.

## Decision

1. **Style values come from the Tailwind theme only.** Components and CSS use the theme's variables,
   never a literal value:

   | Value | Theme variables | Use | Not |
   | --- | --- | --- | --- |
   | Colours | `--color-*` | `bg-blue`, `var(--color-ink)` | `#1b86f2`, `rgb()`, `bg-white`, `text-slate-400` |
   | Font sizes | `--text-*` | `text-(length:--text-sm)`, `var(--text-sm)` | `text-[.875rem]` |
   | Fonts, weights | `--font-*`, `--font-weight-*` | `font-mono`, `var(--font-weight-bold)` | `monospace`, `700` |
   | Spacing, sizes | `--spacing` | `px-4.5`, `calc(var(--spacing) * 4)` | `px-[18px]`, `padding: 18px` |
   | Radii | `--radius-*` | `rounded`, `rounded-2xl`, `var(--radius)` | `rounded-[10px]` |
   | Shadows | `--shadow-*`, `--elevation-*` | `var(--elevation-3) var(--color-shadow)` | `0 4px 16px` |

   Literal values live in `tokens.css` and in theme files only.
2. **A theme is one CSS file** that redefines the theme's variables:

   ```css
   :root[data-theme='acme'] { --color-blue: #0f766e; }
   :root[data-theme='acme'].dark { --color-blue-soft: #0b2e2b; }
   ```

   It is selected by `data-theme` on `<html>`. Dark mode stays the `.dark` class.
3. **Every part of a component can be overridden from the outside.** A component exposes one
   `className` prop per part and a render prop for parts one may replace, with defaults:

   ```tsx
   <Modal overlayClassName="…" contentClassName="…" titleClassName="…" header={(title) => …} />
   ```

4. **The name, the mascot and every icon are configured, not coded.** Icons have a name and a
   default in one table (`packages/ui/src/lib/icons.ts`); components write `brandIcon('badge')`,
   never `'🏅'`. A fork overrides some in a module its entry point imports first:

   ```ts
   configureBranding({ name: 'acme', mascotSrc: '/acme.png', icons: { badge: '🎖️', 'category.kubernetes': '⎈' } });
   ```

   The two icons drawn by CSS are variables (`--icon-check`), set by the theme.
5. **A check stops literal values.** `pnpm lint` counts the literal values of the table above, and
   icons outside the icon table, per file against a baseline (`scripts/theme-baseline.json`),
   which is empty: a new literal value fails the lint.

## Consequences

- A fork restyles pupitre with one CSS file, one call to `configureBranding()` and `className`
  props.
- Icons have semantic names (`check`, `lock`, `nav.my-badges`, `level.3`): changing `check` changes
  every check mark.
- Every colour is a variable of `tokens.css`: by role where it has one (`--color-good-text`,
  `--color-cat-1`), or in a palette of tones named like Tailwind's (`--color-tone-amber-300`).
- Font sizes, radii and shadows follow one scale each: values a pixel or two apart were merged
  (`.78rem` and `.82rem` become `--text-xsm`, `.8rem`).
- `packages/ui/src/styles/pupitre/*.css` are no longer frozen copies: their values move to the
  theme's variables.

## Alternatives

- **A three-level token system (primitives, roles, component tokens).** More flexible, but too much
  for a first version.
- **One stylesheet per client.** Each client would fight pupitre's CSS, selector by selector.
