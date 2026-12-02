// Course presentation rules of the pupitre Astro frontend (pages/courses/index.astro,
// pages/courses/[slug]/index.astro), shared by every screen that shows a course.

import { branding } from '@pupitre/ui/lib/branding';

type CourseLike = { category?: string; skills?: string[] };

const CATEGORY_META: Record<string, { label: string; icon: string }> = {
  linux: { label: 'Linux', icon: '🐧' },
  devops: { label: 'DevOps', icon: '⚙️' },
  kubernetes: { label: 'Kubernetes', icon: '☸️' },
  docker: { label: 'Docker', icon: '🐋' },
  networking: { label: 'Réseaux', icon: '🌐' },
  security: { label: 'Sécurité', icon: '🛡️' },
  programming: { label: 'Programmation', icon: '💻' },
  python: { label: 'Python', icon: '🐍' },
  git: { label: 'Git', icon: '🔀' },
  cloud: { label: 'Cloud', icon: '☁️' },
  database: { label: 'Base de données', icon: '🗄️' },
  'internal-testing': { label: 'Tests internes', icon: '🧪' },
};

export function categoryLabel(slug: string): string {
  return CATEGORY_META[slug]?.label ?? slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ');
}

export function categoryIcon(slug: string): string {
  return branding().categoryIcons[slug] ?? CATEGORY_META[slug]?.icon ?? '📖';
}

const ICON_RULES: [RegExp, string][] = [
  [/pentest|hack|exploit|cyber|vuln|ctf/, '🔐'],
  [/security|sécurité|secure/, '🛡️'],
  [/linux|unix|bash|shell/, '🐧'],
  [/git|gitlab|github|ci.?cd|devops|pipeline/, '⚙️'],
  [/docker|container|podman/, '🐋'],
  [/kubernetes|k8s|helm/, '☸️'],
  [/python/, '🐍'],
  [/network|réseau|tcp|ip|wifi/, '🌐'],
  [/cloud|aws|azure|gcp/, '☁️'],
  [/database|sql|postgres|mysql/, '🗄️'],
  [/web|http|html|css|frontend/, '🌍'],
  [/javascript|typescript|node/, '📦'],
  [/go|golang/, '🦫'],
];

/** Thumbnail icon derived from the category and skills (the API has no thumbnail). */
export function courseIcon(course: CourseLike, fallback = categoryIcon(course.category ?? '')): string {
  const branded = branding().categoryIcons[course.category ?? ''];
  if (branded) return branded;
  const tags = [course.category ?? '', ...(course.skills ?? [])].join(' ').toLowerCase();
  return ICON_RULES.find(([pattern]) => pattern.test(tags))?.[1] ?? fallback;
}

export const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé',
};

export const DIFFICULTY_BADGES: Record<string, string> = {
  beginner: 'badge-green',
  intermediate: 'badge-orange',
  advanced: 'badge-red',
};

export const LEVEL_ORDER: Record<string, number> = { beginner: 1, intermediate: 2, advanced: 3 };

/** Colour palette per category, assigned in order of appearance. The colours are theme
 *  variables (--color-cat-N and --color-cat-N-soft in tokens.css), so a theme can change them. */
export const CATEGORY_PALETTE = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
  dot: `var(--color-cat-${n})`,
  thumbBg: `var(--color-cat-${n}-soft)`,
}));

export type CategoryColor = { dot: string; thumbBg: string };

/** Stable colour per category for one list of categories. */
export function categoryColors(categories: string[]): (category: string) => CategoryColor {
  const order = [...new Set(categories)];
  return (category) => CATEGORY_PALETTE[Math.max(order.indexOf(category), 0) % CATEGORY_PALETTE.length]!;
}

/** XP granted for completing a course; hard-coded in the frontend for now. */
export const COURSE_XP = 200;
