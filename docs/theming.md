# Theming

pupitre's look lives in tokens: CSS variables in [`packages/theme`](../packages/theme/README.md).
This page holds the rules of the theming work. A merge request that adds a token is judged on it.

## Graphic acceptance rule

A token exists only if it falls in a Tailwind v4 namespace that generates a utility. The
namespaces, the expected utilities and the traps are in the
[namespace table](../packages/theme/README.md#namespaces-and-their-utilities). It was built by
compiling with tailwindcss 4.3.3.

Two traps found the same way:

- size namespaces are written in full: `--max-width-*`, not `--max-w-*`;
- `@theme inline` copies the value into the rule, which breaks the theme switch. Use `@theme`.

When in doubt, check it: load the design system and diff the list of classes.

## Checking a token

`classes.mjs` prints every class the theme generates. Run it from `packages/ui`, which has
`tailwindcss`:

```js
// node classes.mjs > before.txt
import { readFile } from 'node:fs/promises';
import { __unstable__loadDesignSystem } from 'tailwindcss';

const theme = await readFile('node_modules/tailwindcss/theme.css', 'utf8');
const tokens = await readFile('../theme/tokens.css', 'utf8');
const ds = await __unstable__loadDesignSystem(`${theme}\n${tokens}`);
console.log(ds.getClassList().map(([name]) => name).sort().join('\n'));
```

Run it before and after the change, then compare:

```sh
node classes.mjs > before.txt
# add the token to tokens.css
node classes.mjs > after.txt
diff before.txt after.txt
```

A new token must add the expected classes. An empty diff means the token is in no namespace.

## Vocabulary

Technical terms stay in English, untranslated: token, scale, theme switch, override, slot props,
lint, CI gate, lazy loading, storageState, error boundary, empty state, loading state, flaky,
screenshot, popover, sticky, dropdown.

The same goes for user story, user journey, step (of a scale), modal, dialog, route guard, focus
ring, drag and drop, pagination, identity provider, full reload, matcher, cutover, unhandled
rejection, wiring, filler accounts.

Tasks are written in French. Write the right column, never the left one:

| Not this | This |
| --- | --- |
| jeton | token |
| rejeu | session replay, storageState |
| molette | option globale |
| listes flottantes | Select, Combobox, Popover |
| bulles, infobulles | popover, tooltip |
| collant | sticky |
| dérive | régression |
| en amont, en aval | avant, après, prérequis |
| limites d'erreur | error boundaries |
| chargement paresseux | lazy loading |
| garde-fou | what it is: règle de lint, test de non-régression, CI gate |
| séquencement | one line « Prérequis : #… » |

## Task format

- one sentence is 20 words at most;
- one checkbox is one commit;
- six checkboxes at most per task;
- the body has three blocks: `Pourquoi` (3 lines at most), `À faire`, `Fait quand`;
- `Fait quand` is a command or an observable state, never an intention;
- no ADR in this work;
- no regression tooling: regression checks are manual, written in each task's `Fait quand`.
