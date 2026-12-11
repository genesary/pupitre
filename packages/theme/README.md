# @pupitre/theme

pupitre's theme: CSS variables only. A fork restyles pupitre by redefining them in its own file,
never by editing a component. Rules and vocabulary: [`docs/theming.md`](../../docs/theming.md).

| File | Content |
| --- | --- |
| `tokens.css` | Every token, in Tailwind's `@theme` |
| `base.css` | Element defaults: body, headings, links |
| `theme.dark.css` | Dark mode: the `dark` class on `<html>` |
| `theme.demo.css` | A fork theme: variables only, selected by `data-theme="demo"` |

## Plug in a theme

Write one file of variables. Override the tokens in this order:

1. Surfaces and text: `--color-surface-*`, `--color-ink*`.
2. Borders: `--color-line*`.
3. Primary action: `--color-primary`, and `--color-on-primary` readable on it.
4. Status: `--color-success|warning|danger|info` and their `-ink`. `-soft` follows by itself.
5. Shape: `--radius-*`, `--shadow-*`, `--border-width*`.
6. Fonts: `--font-sans`, `--font-brand`. Load the font files yourself.
7. Dark mode: the same roles under `.dark`. A colour of the light block is kept in dark mode
   unless redefined there.

The decoration palette (categories, tints, podium) is optional. Full example:

```css
/* theme.acme.css */
:root[data-theme='acme'] {
  --color-surface-page: #f7faf9;
  --color-surface-card: #ffffff;
  --color-surface-raised: #ffffff;
  --color-surface-inset: #f0f4f8;
  --color-ink: #1f2933;
  --color-ink-muted: #52606d;
  --color-line: #d9e2ec;
  --color-primary: #115e59;
  --color-on-primary: #ffffff;
  --color-info: #0f766e;
  --color-info-ink: #115e59;
  --radius-card: 4px;
  --radius-lg: 8px;
}

:root[data-theme='acme'].dark {
  --color-surface-page: #111817;
  --color-surface-card: #1b2524;
  --color-surface-raised: #1b2524;
  --color-surface-inset: #17201f;
  --color-ink: #e4e7eb;
  --color-ink-muted: #9aa5b1;
  --color-line: #27323a;
  --color-info: #2dd4bf;
  --color-info-ink: #5eead4;
}
```

Import it after the design system, in the app's CSS entry:

```css
@import '@pupitre/ui/globals.css';
@import './theme.acme.css';
```

Select it on the root element: `<html data-theme="acme">`. Check it with `pnpm dev:mock`, in light
and dark mode. `theme.demo.css` is a complete theme built this way.

No component takes a `variant` or a `style` prop for this: a different look is a different token
value.

## Namespaces and their utilities

A token generates utilities only in a Tailwind v4 namespace. Compiled with tailwindcss 4.3.3.

| Token example | Generated utilities |
| --- | --- |
| `--color-canvas` | `bg-` `text-` `border-` `border-t-` `divide-` `fill-` `stroke-` `ring-` `inset-ring-` `ring-offset-` `outline-` `accent-` `caret-` `placeholder-` `decoration-` `from-` `via-` `to-` `shadow-` `scrollbar-thumb-canvas` |
| `--text-display` | `text-display`; `--text-display--line-height` sets its line height |
| `--font-brand` | `font-brand` |
| `--font-weight-bold` | `font-bold` |
| `--font-stretch-condensed` | `font-stretch-condensed` |
| `--font-feature-settings-nums` | `font-feature-settings-nums` |
| `--font-variation-settings-soft` | `font-variation-settings-soft` |
| `--leading-snug` | `leading-snug` |
| `--tracking-wide` | `tracking-wide` |
| `--spacing-card` | `p-` `pt-` `px-` `m-` `mb-` `mx-` `gap-` `gap-x-` `w-` `h-` `size-` `basis-` `inset-` `top-` `translate-x-` `space-x-` `indent-` `scroll-p-card`, `max-w-card`, `border-spacing-card` |
| `--inset-gutter` | `inset-` `inset-x-` `top-` `bottom-` `left-` `right-gutter` |
| `--radius-card` | `rounded-card`, `rounded-t-card`, `rounded-tr-card`, `rounded-s-card` |
| `--border-width-thick` | `border-thick`, `border-t-thick`, `border-x-thick`, `divide-x-thick` |
| `--border-color-canvas` | `border-canvas`, `border-t-canvas`, `border-x-canvas`, `divide-canvas` |
| `--fill-canvas` | `fill-canvas`; `--color-canvas` gives the same utility |
| `--max-width-measure` | `max-w-measure` |
| `--min-width-field` | `min-w-field` |
| `--container-modal-wide` | `w-` `max-w-` `min-w-` `basis-` `columns-` `inline-modal-wide` |
| `--z-index-modal` | `z-modal`, `-z-modal` |
| `--shadow-card` | `shadow-card` |
| `--shadow-color-tint` | `shadow-color-tint` |
| `--inset-shadow-inner` | `inset-shadow-inner` |
| `--inset-shadow-color-inner` | `inset-shadow-color-inner` |
| `--drop-shadow-lift` | `drop-shadow-lift` |
| `--drop-shadow-color-lift` | `drop-shadow-color-lift` |
| `--text-shadow-warm` | `text-shadow-warm` |
| `--text-shadow-color-warm` | `text-shadow-color-warm` |
| `--ease-emphasized` | `ease-emphasized` |
| `--transition-duration-fast` | `duration-fast` |
| `--transition-delay-peek` | `delay-peek` |
| `--animate-flap` | `animate-flap` |
| `--blur-soft` | `blur-soft`, `backdrop-blur-soft` |
| `--opacity-veil` | `opacity-veil`, `backdrop-opacity-veil` |
| `--rotate-tilt` | `rotate-tilt`, `rotate-x-tilt`, `-rotate-tilt` |
| `--scale-lift` | `scale-lift`, `scale-x-lift`, `-scale-lift` |
| `--translate-nudge` | `translate-nudge`, `translate-x-nudge`, `-translate-x-nudge` |
| `--skew-slide` | `skew-slide`, `skew-x-slide` |
| `--outline-color-focus` | `outline-focus` |
| `--outline-width-focus` | `outline-focus` |
| `--outline-offset-focus` | `outline-offset-focus`, `-outline-offset-focus` |
| `--ring-width-focus` | `ring-focus`, `inset-ring-focus` |
| `--ring-color-focus` | `ring-focus`, `inset-ring-focus` |
| `--ring-offset-width-card` | `ring-offset-card` |
| `--ring-offset-color-card` | `ring-offset-card` |
| `--max-height-sheet` | `max-h-sheet` |
| `--min-height-touch` | `min-h-touch` |
| `--aspect-thumb` | `aspect-thumb` |
| `--columns-panel` | `columns-panel` |
| `--order-promo` | `order-promo`, `-order-promo` |
| `--stroke-line` | `stroke-line`, also fed by `--color-line` |
| `--stroke-width-icon` | `stroke-icon` |
| `--text-indent-quote` | `indent-quote`, `-indent-quote` |
| `--text-decoration-thickness-link` | `decoration-link` |
| `--text-decoration-color-link` | `decoration-link` |
| `--text-underline-offset-link` | `underline-offset-link`, `-underline-offset-link` |
| `--list-style-type-check` | `list-check` |
| `--list-style-image-bullet` | `list-image-bullet` |
| `--perspective-stage` | `perspective-stage` |
| `--perspective-origin-center` | `perspective-origin-center` |

Size namespaces are written in full: `--max-width-*`, `--min-width-*`, `--max-height-*`,
`--min-height-*`. `--max-w-*` and `--min-w-*` generate nothing.

Tested and refused: `--duration-*`, `--letter-spacing-*`, `--transition-timing-function-*` and
`--flex-*` generate nothing. `--breakpoint-*` creates variants, not classes.

## pupitre's tokens

### Colour roles

Components use a colour by what it is for, never by its hue: `text-ink-muted`, not `text-[#6b7280]`.
A theme, and `.dark`, only redefine these variables.

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-ink` | `#2b2f36` | `#dde1ea` | Running text |
| `--color-ink-muted` | `#69707e` | `#8b92a0` | Secondary text: metadata, hints |
| `--color-ink-subtle` | `#7c8492` | `#7a8190` | Icons and large text only (3:1) |
| `--color-primary` | `#1466c4` | `#1f74d6` | Primary action: buttons, slider |
| `--color-primary-ink` | `--color-primary` | `#7db8f7` | Text in the primary colour: links |
| `--color-on-primary` | `#ffffff` | same | Text on the primary colour |
| `--color-surface-page` | `#fefefe` | `#16181f` | Page background |
| `--color-surface-card` | `#ffffff` | `#1e2128` | Cards, panels |
| `--color-surface-raised` | `#ffffff` | `#1e2128` | Popovers, menus, modals |
| `--color-surface-inset` | `#f3f5f9` | `#1a1d24` | Fields, wells, grey badges |
| `--color-surface-glass` | card at 80 % | `--color-surface-card` | Translucent cards over the background drawing; solid in dark mode |
| `--color-surface-backdrop` | `rgb(0 0 0 / .4)` | same | Veil behind a modal |
| `--color-line` | `#e2e6ef` | `#252830` | Borders |
| `--color-line-strong` | `#878f9e` | `#6a7181` | Borders that must show (3:1): fields, outline buttons |
| `--color-line-subtle` | `#e8edf5` | `#1f2229` | Lines inside a card |
| `--color-success` | `#3bb273` | same | Success: icons, bars |
| `--color-warning` | `#ff9d18` | same | Warning |
| `--color-danger` | `#c4332c` | `#d63a33` | Error, destructive action |
| `--color-info` | `#1b86f2` | same | Information |

Each status has two companions:

- `-soft`: the same hue at 10 % alpha, for a background (`bg-success-soft`);
- `-ink`: the dark text readable on it (`text-success-ink`).

| Status | `-ink` light | `-ink` dark |
| --- | --- | --- |
| success | `#186b41` | `#4ade80` |
| warning | `#875000` | `#fb923c` |
| danger | `#a83434` | `#f87171` |
| info | `#1466c4` | `#7db8f7` |

Components use these roles only. The rest of `tokens.css` (purple, tints, podium, categories,
admin sections, path map) is decoration with no role; the path map's colours are built on the
roles.

### Other tokens

| Token | Role |
| --- | --- |
| `--font-sans`, `--font-brand`, `--font-mono` | Running text, the brand name, code |
| `--text-micro` … `--text-jumbo` | Sizes by role: counters, metadata, labels, body, intro, titles, display |
| `--font-weight-*` | normal, medium, semibold, bold, extrabold |
| `--spacing` | The unit: `p-4` is 4 units |
| `--spacing-compact`, `-default`, `-card`, `-page` | Gaps and paddings by use, as multiples of `--spacing` |
| `--spacing-icon-button`, `--spacing-topbar` | Icon button size, top bar height |
| `--radius-sm`, `-md`, `-lg`, `-full` | The radius scale |
| `--radius-card` | Cards, and `rounded` alone |
| `--border-width-thin`, `--border-width`, `-thick` | Border widths; `border` alone is the middle one |
| `--shadow-sm`, `-md`, `-lg` | The shadow scale; `none` flattens the interface |
| `--shadow-card`, `-focus`, `-hover`, `-drawer`, `-float`… | Shadows by use |
| `--container-sidebar`, `-modal`, `-modal-wide`, `-auth` | Widths of the side menu, modals, sign-in |
| `--container-course-column`, `-md`, `-sm` | Left column of the course page and the lesson |
| `--container-lesson-outline` | Outline on the right of the lesson |
| `--max-height-sheet`, `--height-view` | Tallest modal, the page under the top bar |
| `--z-index-dropdown` … `--z-index-toast` | Stacking order, low to high |
| `--ease-standard`, `--ease-emphasized` | Easing curves |
| `--transition-duration-fast`, `-base`, `-slow`, `-slower` | Durations (`-slower`: progress bars, the drawer veil) |
| `--icon-check`, `--icon-skill` | Icons drawn by the CSS; the others are in `@pupitre/core/lib/icons` |
| `--adm-*` | Admonition colours in lessons |

