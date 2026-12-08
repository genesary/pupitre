import { brandIcon, type IconName } from '../lib/branding';

type BrandIconProps = {
  /** An icon of the icon table (lib/icons.ts). */
  name?: IconName;
  /** An icon read elsewhere: a category, a path, a badge. Wins over name. */
  glyph?: string;
  className?: string;
};

/**
 * An icon of the icon table, hidden from screen readers: it is decoration, and the text next to it
 * says what it means. A button with an icon alone needs an aria-label.
 */
export function BrandIcon({ name, glyph, className }: BrandIconProps) {
  return (
    <span data-slot="brand-icon" aria-hidden="true" className={className}>
      {glyph ?? (name ? brandIcon(name) : null)}
    </span>
  );
}
