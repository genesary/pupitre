import { Activity, Puzzle, Settings, type LucideIcon } from 'lucide-react';

import type { AdminIconName } from '@pupitre/ui/components/icons';

// Navigation entries, with the labels,
// emojis, icons and colours of the pupitre Astro frontend.

export type NavItem = { to: string; label: string; icon: string };
export type NavSection = { label: string; items: NavItem[] };

export const SIDE_MENU: NavSection[] = [
  {
    label: 'Mon apprentissage',
    items: [
      { to: '/courses', label: 'Catalogue', icon: '📚' },
      { to: '/my-courses', label: 'Mes cours', icon: '🎓' },
      { to: '/my-paths', label: 'Mes parcours', icon: '🗺️' },
      { to: '/my-groups', label: 'Mes groupes', icon: '👥' },
    ],
  },
  {
    label: 'Progression & Gamification',
    items: [
      { to: '/my-badges', label: 'Mes badges', icon: '🏅' },
      { to: '/my-xp', label: 'Mon XP', icon: '⚡' },
      { to: '/leaderboard', label: 'Classement', icon: '🏆' },
    ],
  },
  {
    label: 'Compétences & Planning',
    items: [
      { to: '/my-skills', label: 'Mes compétences', icon: '🎯' },
      { to: '/agenda', label: 'Agenda', icon: '📅' },
    ],
  },
];

export type AdminNavItem = {
  to: string;
  label: string;
  color: string;
  icon: AdminIconName | LucideIcon;
  managerToo?: boolean;
};

/**
 * One list for every admin page (the Astro frontend had two). The
 * first eight entries are those of layouts/Admin.astro; Patterns, Paramètres and
 * Monitoring come from the old dashboard and get matching icons.
 */
export const ADMIN_MENU: AdminNavItem[] = [
  { to: '/admin', label: 'Tableau de bord', color: 'var(--color-admin-dashboard)', icon: 'dashboard' },
  { to: '/admin/users', label: 'Utilisateurs', color: 'var(--color-admin-users)', icon: 'users' },
  { to: '/admin/courses', label: 'Cours', color: 'var(--color-admin-courses)', icon: 'courses' },
  { to: '/admin/paths', label: 'Parcours', color: 'var(--color-admin-paths)', icon: 'paths' },
  { to: '/admin/groups', label: 'Groupes', color: 'var(--color-admin-groups)', icon: 'groups' },
  { to: '/admin/leaderboard', label: 'Classement', color: 'var(--color-admin-leaderboard)', icon: 'leaderboard' },
  { to: '/admin/labs', label: 'Labs', color: 'var(--color-admin-labs)', icon: 'labs' },
  { to: '/admin/exports', label: 'Exports CSV', color: 'var(--color-admin-exports)', icon: 'exports', managerToo: true },
  { to: '/admin/patterns', label: 'Patterns', color: 'var(--color-admin-patterns)', icon: Puzzle },
  { to: '/admin/settings', label: 'Paramètres', color: 'var(--color-admin-settings)', icon: Settings },
  { to: '/admin/monitoring', label: 'Monitoring', color: 'var(--color-admin-monitoring)', icon: Activity },
];

/** layouts/Manager.astro */
export const MANAGER_MENU = [
  { to: '/manager/users', label: '👥 Mes membres' },
  { to: '/manager/groups', label: '🏷️ Mes groupes' },
  { to: '/manager/paths', label: '🗺️ Parcours' },
];
