# ADR 0001: a skinless, token-first UI library

- Status: Proposed
- Date: 2026-12-01
- Decides: the UI library; this ADR is accepted before the library's first line of code
- Related: ADR 0002 (single SPA and package model) and ADR 0003 (frontend concepts), to come

## Context

The frontend at v3.0.1 vendors shadcn primitives in `packages/ui` and styles the application with
the CSS ported from the Astro frontend (`packages/ui/src/styles/pupitre/*.css`, about 4,400
lines). Colours, sizes and the dark mode are written in two places: in that CSS, and in the class
names of the components themselves. A rough count on `main`:

| What | Count |
| --- | --- |
| hexadecimal colours in `apps/` and `packages/` | about 520 |
| `px` values in the same sources | about 800 |
| `dark:` class prefixes | 15 |
| variant props (`class-variance-authority`) | every shadcn component |

Because of that, a downstream fork cannot restyle pupitre with a theme. It has to add a second
layer of CSS that fights the first one, selector by selector, and that layer grows with every
change upstream.

We want the opposite: a library whose components carry no colour, font, radius or spacing of their
own. Everything goes through CSS variables, and a theme is a file of variables, never a stylesheet
per consumer. A fork then restyles the whole application by overriding variables, without touching
a component.

## Decision

### 1. Three levels of tokens, in this order only

| Level | Example | Role | Who rewrites it |
| --- | --- | --- | --- |
| N1 primitives | `--kit-space-4`, `--kit-blue-600`, `--kit-radius-2` | raw values, no intent | nobody in a theme (see §6) |
| N2 semantic | `--kit-fg-plain`, `--kit-bg-action-neutral`, `--kit-border-modifier-strong`, `--kit-state-danger` | one intent, stated once | the theme, and only this level |
| N3 component | `--kit-button-primary-bg`, `--kit-select-trigger-h`, `--kit-field-gap` | what a component reads, per state | the theme, or a local override |

Rules:

- **One source for N1.** A JSON file in the [DTCG](https://www.designtokens.org/) format generates
  the CSS variables and the token documentation. Nothing else may be written before it exists.
- **A component never reads an N1.** It reads N3, or N2 when no N3 is needed.
- **No literal value in a component**: no `#hex`, `px` or `rem`, and no Tailwind arbitrary value
  such as `bg-[#fff]` or `h-[36px]`. A lint rule and a build test enforce it (§7).
- **N3 carries the states, not only the rest state**: `hover`, `focus-visible`, `active`,
  `disabled`, `invalid`, `loading`. A component exposes its state in `data-*` attributes
  (`data-state`, `data-slot`, `data-invalid`), and its CSS maps each state to its
  variables.
- **N2 colours are named by role**: primary and secondary action, accent, subtle, destructive, plus
  `border`, `input` and `ring`. A theme maps its palette onto these roles; a component never
  names a hue.
- **No fixed metric in a component**: a height, padding or radius is an N3 token with one default
  value, never a number written in the component and never one number per size.
- **State colours come in pairs**: `--kit-state-<name>` and `--kit-state-<name>-soft`, its light
  background (10 % alpha), for success, warning, error and information.
- **The token families are numbered**: spacing from 0 to 12 by steps of 0.25rem, semantic spacings
  by use (icon button, compact item, default, card, page), a small radius (2 to 4 px, no pill
  everywhere), shadows, durations and easings, breakpoints, animation presets, scrollbar, and a
  z-index scale of six steps (base, default, floating lists, sticky, modals, tooltips).

### 2. Themes are files of variables, switched with an attribute

- A theme is one file of N2 and N3 variables. Switching themes sets an attribute,
  `data-theme="default|<name>"`, on `<html>` or on a container. Nothing is rebuilt.
- **Dark mode stays a class on `<html>`**: `.dark`, never `prefers-color-scheme` and never the
  `dark:` prefix in a component. Under `.dark`, a theme only changes variables.
- No other global switch: no `data-accent`, `data-scaling` or `data-radius`. A palette, density or
  radius variant is one more theme file, not one more attribute.
- **No theme flash**: the existing `theme-init.js` script, loaded before the CSS, sets the
  attribute and the class before the first paint.
- The library ships three themes: `default` (today's pupitre look, so that the move to tokens
  changes nothing on screen), its dark variant, and a **demonstration third-party theme** that
  restyles the whole application. The demonstration theme is the test of the fork contract (§6).

### 3. Radix underneath, one render per component

- Radix provides the primitives: focus trap, keyboard, `aria-*`, `data-state`, portals (Dialog,
  Select, Popover, Checkbox, RadioGroup, Switch, ToggleGroup, Calendar, Tooltip, Tabs, Toast,
  menus). We write no headless behaviour by hand.
- **One render per component.** No `variant`, `color`, `grayColor`, `size`, `radius` or
  `highContrast` prop. A theme that wants a softer button changes `--kit-button-primary-bg` and
  `--kit-radius-*`; it does not ask for `variant="soft"`. The only style props accepted are the
  ones behaviour imposes: `disabled` and `loading`.
- **This is a deliberate choice** against the usual practice of design systems, where variants are
  a pillar and every variant is implemented and tested. Here a component has one render and the
  diversity comes from tokens. Its definition of done is "every **state** implemented and tested".
- `className` is not a theming tool. It is an escape hatch for local layout (width, `flex-1`, grid
  placement). A `className` that sets a colour is a defect.
- Hard dependencies of the library: Radix, and `clsx` with `tailwind-merge`. Nothing more:
  `class-variance-authority` goes away, as no real variant is left to describe. No dependency on a
  private package and no internal hostname.
- A component must look presentable with no application CSS at all: that is the library's own
  test.
- Output: Tailwind v4 utilities generated from the tokens, and a `theme.css` exported so that the
  consuming application uses the same variables in its own markup.

### 4. Atomic structure, documented patterns

- Atoms, molecules, organisms. An atom does not compose another atom of the same family; a
  molecule composes atoms. One file per component (`button.tsx`, exports `Button` and
  `ButtonProps`).
- **Every component has a pattern doc** in four parts: Presentation, Design, Code, Accessibility,
  with do and don't side by side. Each rule opens with a bold hook sentence followed by one
  sentence of justification; a rule without its rationale is cut in review.
- **No pattern doc, no merge.** Patterns are indexed in a README. Cross-cutting composition rules
  (which overlay stacks over which, which feedback, which empty state) live in one global
  document, never in a component's doc.
- Scope of v1: the pattern families button, dialog, feedback, fields, selection, data views,
  navigation and disclosure, plus a living **audit** document that records the gaps found between
  the library and its consumers.
- Tooling: Storybook with generated docs, axe-core, and centralised animation presets (fade,
  slide, scale, spring config): a component does not invent its own easing.
- **Accessibility is a contract**: `aria-invalid` and `aria-describedby` on every field in error,
  `aria-disabled`, focus always visible, Escape closes overlays, arrow keys in menus, a logical tab
  order. A component is done when it renders without errors, is responsive, works with the
  keyboard, shows its focus, its disabled and loading states, has its stories, passes axe-core and
  exports its types.

### 5. Forms driven by react-hook-form

- The binding is declared once, on the container: `<Field control={control} name="slug">`. A
  `FieldValidityProvider` context passes it to the wrapped control; `id`, `htmlFor`,
  `aria-describedby` and the error message id are generated there.
- The invalid state comes from the form: `Field` reads `useFormState` and passes `invalid` to the
  fifteen controls (Input, Textarea, Checkbox, Switch, RadioGroup, Select, Combobox, Toggle,
  ToggleGroup, SegmentedControl, Calendar, CodeEditor, FileUpload, InputOTP, EditableText). The
  message comes from the resolver; `errorMessage` only forces one. The red outline is one rule,
  identical from one control to another.
- Validation runs on blur (`field.onBlur` passed to every control) and when a floating list
  closes, never when it opens: a Select that opens does not turn red.
- A zod resolver is provided, so that the schema stays the single source of the rules.
- A living test page exercises every component and every pattern with zod and react-hook-form,
  and automated tests replay it. That page is the definition of "drivable".

### 6. The fork contract

- MIT licence. The README explains how to plug in a theme.
- **A fork differs from upstream by its theme only.** Its theme file sets N2 and N3; it never adds
  a component, a selector or an `!important` to obtain a render. The day it needs one, that is an
  upstream defect, not a task for the fork.
- **A theme never redefines an N1**, which keeps forks coherent. A brand ramp, however, is a raw
  value, so an N1. To keep both rules, the library accepts **a consumer-provided N1 set**: a fork
  may replace the N1 source as a whole with its own DTCG file (same token names, its own values),
  generated by the same tool; its theme then only aliases N2 and N3 onto it. Without that, every
  fork would copy literal values into its theme, which is what the N1 rule exists to prevent.
- The brand of a downstream consumer (palette, fonts, radii) is absent from the library and from
  this repository: it exists only in that consumer's N1 set and theme. Font files are the
  consumer's responsibility; the library only names font families in tokens.
- No name, URL or hostname of a downstream consumer in the code, the comments, the CI or the
  fixtures.

### 7. The whole pupitre UI goes through tokens

There is no zone outside the scope. What is not a form atom may stay in `packages/ui` instead of
moving into the library, but it must be themable by tokens alone, exactly like an atom: the guided
tour (`TourRunner`, `TourBubble`, spotlight, arrows), the sanitised markdown (`MarkdownContent`,
`SafeHtml`, table of contents, code blocks), syntax highlighting (its theme derived from the
tokens), Mermaid (its theme generated from the N2/N3 variables at render time), the code editor and
the JSON preview of modules, `SortableList` (drag ghost and drop indicator included), progress bars,
completion rings, status chips, course cards and thumbnails, calendar bubbles and timeline.

Guards, on the whole frontend and not only the library folder:

- **Static check, on every pull request:** stylelint on CSS and an ESLint rule on TSX reject
  literal `#hex`, `px` and `rem` values, Tailwind arbitrary values and `dark:` outside the N1
  source and the generated files; a build test scans the built library for the same.
- **Screenshot check:** Playwright captures a fixed set of pages in the three themes. It is the
  only proof that the whole UI follows the theme, so it runs in CI before a release and on pull
  requests that touch styles.

## Questions settled

1. **Name, token prefix, package.** The library is a dedicated package, `packages/kit`
   (`@pupitre/kit`), publishable on public npm. Token prefix: `--kit-`. `packages/ui` stays the
   package of pupitre's own components (ADR 0002) and consumes `@pupitre/kit`. A dedicated
   package keeps the library free of pupitre code, which is what makes it forkable and testable on
   its own (`pnpm install` from public npm builds and tests it).
2. **pupitre's own CSS** (`.link-btn`, `.tab-btn`, `.chip-reset`, the spinners, the cards). It is
   brought to tokens **with the library**, not later: the demonstration theme can restyle the whole
   interface only that way. To keep pull requests reviewable, the anti-literal rule starts as an
   error for new and changed code, with a baseline of existing files that may only shrink; the
   migration is done when the baseline is empty.
3. **Licence and governance.** MIT. A `CODEOWNERS` entry names the maintainers of
   `packages/kit`; an outside contribution is merged after one maintainer's review, with its
   pattern doc (§4).
4. **Where the theme guard sits.** Both, at different costs: the static check gates every pull
   request (cheap, catches a literal value at the line that adds it); the three-theme screenshots
   prove §7 and run before a release and on style changes (costly, but nothing else proves that the
   whole UI follows the theme).

## Consequences

- The move starts as a visual no-op: the `default` theme reproduces today's look, so each step can be
  checked by screenshots before anything changes on screen.
- The existing pupitre CSS and the shadcn components in `packages/ui` are rewritten on tokens;
  `class-variance-authority` and the `dark:` prefixes disappear. The rule "the pupitre CSS is
  copied unchanged" no longer holds once this ADR is accepted.
- Every component costs more to merge (pattern doc, stories, axe-core, all states), and the
  library pays it back: forks need no CSS of their own.
- New dependencies: Storybook and axe-core (development), a DTCG token generator (build time),
  stylelint (lint). Runtime dependencies stay Radix, `clsx` and `tailwind-merge`.
- Documentation is reviewed when this ADR is accepted: no document may describe an architecture the
  code no longer follows.

## Delivery order

1. This ADR, accepted (no code before it).
2. The N1 source, with the CSS and documentation it generates. Nothing else can be written before.
3. The N2 layer and the three themes, switchable without a rebuild.
4. The pattern families, each with its pattern doc, and the index.
5. The components: buttons, fields, selection (Select, Combobox, Checkbox, Switch, RadioGroup,
   SegmentedControl), cards, badges, tables, dialogs and alerts, `Field` and its errors, Progress,
   Spinner, Empty, Alert. One render per component.
6. The react-hook-form binding, the zod resolver and the test page.
7. The rest of the pupitre UI brought to tokens (§7), Mermaid and syntax highlighting included.
8. The guards: anti-literal lint on the whole frontend, keyboard and axe audit, three-theme
   screenshots of the whole application.
9. Licence, README, token documentation.

## Alternatives considered

- **Keep shadcn and theme its CSS variables.** shadcn components carry variants, `dark:` classes and
  Tailwind values in their class names: a theme cannot reach them, which is the problem this ADR
  solves.
- **A component library with theme props (Radix Themes, MUI).** Theming goes through props and a
  provider; a fork would need code, not a file of variables.
- **Variant props, as most design systems do.** Each variant is one more render to
  test in every theme; tokens give the same diversity with one render.
- **Screenshots only, or static checks only.** Static checks miss a component that reads the wrong
  token; screenshots alone are too costly to run on every pull request.
