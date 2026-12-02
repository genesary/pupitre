// What a fork may rename or redraw without editing a component: the product name, its mascot
// and the icons of the course categories (docs/adr/0001-ui-theming-v1.md). Colours stay in the
// theme. A fork calls configureBranding() once, in its entry point, before the first render.

export type Branding = {
  /** Shown next to the mascot in the top bar. */
  name: string;
  /** The mascot image: top bar, sign-in page, quizzes, guided tour. */
  mascotSrc: string;
  /** Icon of a course category, by slug; replaces pupitre's own for the slugs it lists. */
  categoryIcons: Record<string, string>;
};

const defaults: Branding = {
  name: 'pupitre',
  mascotSrc: '/pioupitre.png',
  categoryIcons: {},
};

let current: Branding = defaults;

export function configureBranding(overrides: Partial<Branding>) {
  current = {
    ...current,
    ...overrides,
    categoryIcons: { ...current.categoryIcons, ...overrides.categoryIcons },
  };
}

export function branding(): Branding {
  return current;
}
