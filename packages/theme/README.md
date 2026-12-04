# @pupitre/theme

pupitre's theme: CSS variables only. A fork restyles pupitre by redefining them in its own file
(`theme.demo.css` is an example), never by editing a component.

## Colour roles

Components use a colour by what it is for, never by its hue: `text-ink-muted`, not `text-[#6b7280]`.
A theme, and `.dark`, only redefine these variables.

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-ink` | `#2b2f36` | `#dde1ea` | Running text |
| `--color-ink-muted` | `#69707e` | `#8b92a0` | Secondary text: metadata, hints |
| `--color-ink-subtle` | `#7c8492` | `#7a8190` | Icons and large text only (3:1) |
| `--color-ink-disabled` | `#a0a8b6` | `#5c6370` | Disabled controls (no contrast required) |
| `--color-primary` | `#1466c4` | same | Primary action: buttons, slider |
| `--color-on-primary` | `#ffffff` | same | Text on the primary colour |
| `--color-surface-page` | `#fefefe` | `#16181f` | Page background |
| `--color-surface-card` | `#ffffff` | `#1e2128` | Cards, panels |
| `--color-surface-raised` | `#ffffff` | `#1e2128` | Popovers, menus, modals |
| `--color-surface-inset` | `#f3f5f9` | `#1a1d24` | Fields, wells, grey badges |
| `--color-surface-glass` | card at 80 % | `--color-surface-card` | Translucent cards over the background drawing; solid in dark mode |
| `--color-surface-backdrop` | `rgb(0 0 0 / .4)` | same | Veil behind a modal |
| `--color-line` | `#e2e6ef` | `#252830` | Borders |
| `--color-line-strong` | `#cdd3e0` | `#343844` | Borders that must show: fields, dividers |
| `--color-line-subtle` | `#e8edf5` | `#1f2229` | Lines inside a card |
| `--color-success` | `#3bb273` | same | Success: icons, bars |
| `--color-warning` | `#ff9d18` | same | Warning |
| `--color-danger` | `#e5534b` | same | Error, destructive action |
| `--color-info` | `#1b86f2` | same | Information |

Each status has two companions:

- `-soft`: the same hue at 10 % alpha, for a background (`bg-success-soft`);
- `-ink`: the dark text readable on it (`text-success-ink`).

| Status | `-ink` light | `-ink` dark |
| --- | --- | --- |
| success | `#1d7a4a` | `#4ade80` |
| warning | `#9a5a00` | `#fb923c` |
| danger | `#b93a3a` | `#f87171` |
| info | `#1466c4` | `#7db8f7` |

Components use these roles only. The rest of `tokens.css` (purple, tints, podium, categories,
admin sections, path map) is decoration with no role; the path map's colours are built on the
roles.
