// Course presentation rules of the pupitre Astro frontend (pages/courses/index.astro,
// pages/courses/[slug]/index.astro), shared by every screen that shows a course.

import { brandIcon, type IconName, iconOf, isBranded } from '@pupitre/ui/lib/branding';

type CourseLike = { category?: string; skills?: string[] };

const CATEGORY_LABELS: Record<string, string> = {
  linux: 'Linux',
  devops: 'DevOps',
  kubernetes: 'Kubernetes',
  docker: 'Docker',
  networking: 'Réseaux',
  security: 'Sécurité',
  programming: 'Programmation',
  python: 'Python',
  git: 'Git',
  cloud: 'Cloud',
  database: 'Base de données',
  'internal-testing': 'Tests internes',
};

export function categoryLabel(slug: string): string {
  return CATEGORY_LABELS[slug] ?? slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ');
}

export function categoryIcon(slug: string): string {
  return iconOf(`category.${slug}`) ?? brandIcon('category.default');
}

const ICON_RULES: [RegExp, IconName][] = [
  [/pentest|hack|exploit|cyber|vuln|ctf/, 'topic.pentest'],
  [/security|sécurité|secure/, 'topic.security'],
  [/linux|unix|bash|shell/, 'topic.linux'],
  [/git|gitlab|github|ci.?cd|devops|pipeline/, 'topic.devops'],
  [/docker|container|podman/, 'topic.docker'],
  [/kubernetes|k8s|helm/, 'topic.kubernetes'],
  [/python/, 'topic.python'],
  [/network|réseau|tcp|ip|wifi/, 'topic.network'],
  [/cloud|aws|azure|gcp/, 'topic.cloud'],
  [/database|sql|postgres|mysql/, 'topic.database'],
  [/web|http|html|css|frontend/, 'topic.web'],
  [/javascript|typescript|node/, 'topic.javascript'],
  [/go|golang/, 'topic.go'],
];

/** Thumbnail icon derived from the category and skills (the API has no thumbnail). */
export function courseIcon(course: CourseLike, fallback = categoryIcon(course.category ?? '')): string {
  const category = `category.${course.category ?? ''}`;
  if (isBranded(category)) return iconOf(category)!;
  const tags = [course.category ?? '', ...(course.skills ?? [])].join(' ').toLowerCase();
  const topic = ICON_RULES.find(([pattern]) => pattern.test(tags))?.[1];
  return topic ? brandIcon(topic) : fallback;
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
