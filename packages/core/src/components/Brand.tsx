import { branding } from '../lib/branding';

/**
 * The logo of the top bar: the mascot and the product name (lib/branding.ts). A theme restyles
 * them through their data-slot.
 */
export function Brand() {
  const { name, mascotSrc } = branding();
  return (
    <>
      <img data-slot="brand-mascot" src={mascotSrc} alt={name} className="w-22 h-22 object-contain" />
      <span data-slot="brand-name" className="brand-font text-headline font-bold text-ink">
        {name}
      </span>
    </>
  );
}
