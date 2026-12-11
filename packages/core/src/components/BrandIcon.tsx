import { createElement } from 'react';

import { brandIcon, type IconName } from '../lib/branding';
import { lineIcon } from '../lib/line-icons';

type BrandIconProps = {
  /** An icon of the icon table (lib/icons.ts). */
  name?: IconName;
  /** An icon read elsewhere: a category, a path, a badge. Wins over name. */
  glyph?: string;
  className?: string;
};

/**
 * An icon of the icon table, hidden from screen readers: it is decoration, and the text next to it
 * says what it means. A button with an icon alone needs an aria-label. A "line:<name>" value is
 * drawn as a line icon (lib/line-icons.ts) at the size of the text; any other value is text.
 */
export function BrandIcon({ name, glyph, className }: BrandIconProps) {
  const value = glyph ?? (name ? brandIcon(name) : undefined);
  // A module-level component of line-icons.ts, looked up by name: not created during render.
  const line = lineIcon(value);
  return (
    <span data-slot="brand-icon" aria-hidden="true" className={className}>
      {line ? createElement(line) : value}
    </span>
  );
}
