// The class merge of @pupitre/ui (src/lib/utils.ts), for the app's own components: the library
// exposes components and styles only. utils.test.ts checks both lists against tokens.css.
import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// The token names of @pupitre/theme (tokens.css), by namespace. tailwind-merge only knows
// Tailwind's own scale: without them it reads `text-body` as a colour and drops it next to
// `text-ink`, or keeps both `rounded-card` and `rounded-lg`. utils.test.ts checks these lists
// against tokens.css.
export const THEME_TOKENS = {
  text: ['micro', 'caption', 'label', 'body', 'lede', 'title', 'headline', 'display', 'hero', 'jumbo', 'code', 'code-admonition'],
  spacing: ['compact', 'default', 'card', 'page', 'icon-button', 'topbar'],
  radius: ['sm', 'md', 'lg', 'full', 'card'],
  shadow: ['sm', 'md', 'lg', 'focus', 'card', 'hover', 'success', 'reward', 'accent', 'drawer', 'float'],
  container: ['sidebar', 'quiz', 'course-column', 'course-column-md', 'course-column-sm', 'lesson-outline', 'modal', 'modal-wide', 'auth'],
  borderWidth: ['thin', 'thick'],
  height: ['view'],
  minHeight: ['view'],
  maxHeight: ['sheet'],
  zIndex: ['sticky', 'dropdown', 'overlay', 'modal', 'confirm', 'toast'],
  ease: ['standard', 'emphasized'],
  duration: ['fast', 'base', 'slow', 'slower'],
  font: ['brand'],
};

const borderSides = ['x', 'y', 's', 'e', 't', 'r', 'b', 'l'] as const;

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: THEME_TOKENS.text,
      spacing: THEME_TOKENS.spacing,
      radius: THEME_TOKENS.radius,
      shadow: THEME_TOKENS.shadow,
      container: THEME_TOKENS.container,
      ease: THEME_TOKENS.ease,
      font: THEME_TOKENS.font,
    },
    classGroups: {
      'border-w': [{ border: THEME_TOKENS.borderWidth }],
      ...Object.fromEntries(borderSides.map((side) => [`border-w-${side}`, [{ [`border-${side}`]: THEME_TOKENS.borderWidth }]])),
      h: [{ h: THEME_TOKENS.height }],
      'min-h': [{ 'min-h': THEME_TOKENS.minHeight }],
      'max-h': [{ 'max-h': THEME_TOKENS.maxHeight }],
      z: [{ z: THEME_TOKENS.zIndex }],
      duration: [{ duration: THEME_TOKENS.duration }],
    },
  },
});

/** Joins class names; a later class wins over an earlier one of the same utility. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
