// What a fork may rename or redraw without editing a component: the product name, its mascot
// and every icon (docs/adr/0001-ui-theming-v1.md). Colours and sizes stay in the theme.
//
// A fork calls configureBranding() in a module its entry point imports first: some menus read
// their icons when they load.
//
//   // src/branding.ts, imported first by main.tsx
//   configureBranding({ name: 'acme', icons: { 'category.kubernetes': '⎈', badge: '🎖️' } });

import { DEFAULT_ICONS, type IconName } from './icons';

export type { IconName } from './icons';

/** Known icons by name, plus any category.<slug> or path.<slug> a fork adds. */
export type Icons = Partial<Record<IconName, string>> & Record<string, string>;

export type Branding = {
  /** Shown next to the mascot in the top bar. */
  name: string;
  /** The mascot image: top bar, sign-in page, quizzes, guided tour. */
  mascotSrc: string;
  icons: Icons;
};

let current: Branding = { name: 'pupitre', mascotSrc: '/pioupitre.png', icons: {} };

export function configureBranding(overrides: Partial<Branding>) {
  current = { ...current, ...overrides, icons: { ...current.icons, ...overrides.icons } };
}

export function branding(): Branding {
  return current;
}

/** The icon of that name: the fork's, else pupitre's. */
export function brandIcon(name: IconName): string {
  return current.icons[name] ?? DEFAULT_ICONS[name];
}

/** An icon whose name is built at run time (category.<slug>), or undefined if none is set. */
export function iconOf(name: string): string | undefined {
  return current.icons[name] ?? (DEFAULT_ICONS as Record<string, string>)[name];
}

/** Whether the fork set this icon itself. */
export function isBranded(name: string): boolean {
  return name in current.icons;
}
