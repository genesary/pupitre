import type { ReactElement, ReactNode } from 'react';

import type { IconName } from '../lib/branding';
import { BrandIcon } from './BrandIcon';

type PageHeadingProps = {
  /** The page's menu icon: a name of the icon table, or an icon element. */
  icon: IconName | ReactElement;
  title: ReactNode;
  /** A short line under the title. */
  subtitle?: ReactNode;
  /** Anything else under the title, such as filters. */
  children?: ReactNode;
  /** The class of the h1: the learner pages' title by default. */
  titleClassName?: string;
  className?: string;
};

/** A page title with the page's menu icon in a tile and a short line under it. */
export function PageHeading({
  icon,
  title,
  subtitle,
  children,
  titleClassName = 'page-title',
  className,
}: PageHeadingProps) {
  return (
    <div data-slot="page-heading" className={`flex items-center gap-default${className ? ` ${className}` : ''}`}>
      <span
        aria-hidden="true"
        className="flex items-center justify-center size-28 shrink-0 rounded-card bg-heading-icon-bg text-heading-icon text-display"
      >
        {typeof icon === 'string' ? <BrandIcon name={icon} /> : icon}
      </span>
      <div className="flex flex-col gap-1 min-w-0">
        <h1 data-tour="page-title" className={titleClassName}>
          {title}
        </h1>
        {subtitle && <p className="text-body text-ink-muted">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
