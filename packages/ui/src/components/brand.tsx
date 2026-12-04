import { branding } from '../lib/branding';

type BrandProps = {
  imageClassName?: string;
  nameClassName?: string;
};

/** The logo of the top bar: the mascot and the product name (lib/branding.ts). */
export function Brand({
  imageClassName = 'w-17 h-17 object-contain',
  nameClassName = 'brand-font text-(length:--text-title) font-bold text-ink',
}: BrandProps) {
  const { name, mascotSrc } = branding();
  return (
    <>
      <img src={mascotSrc} alt={name} className={imageClassName} />
      <span className={nameClassName}>{name}</span>
    </>
  );
}
