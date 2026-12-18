import { Fragment } from 'react';

import { BrandIcon } from './BrandIcon';
import { SiteLink } from './SiteLink';

/** A step of a breadcrumb: a link, or plain text for the current page. */
export type Crumb = { label: string; to?: string };

/**
 * Where the page sits: a home icon that leads to the catalogue, the pages above, then the page
 * itself. Drawn with the lesson breadcrumb of pupitre's learning.css.
 */
export function Breadcrumb({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav data-slot="breadcrumb" aria-label="Fil d'Ariane" className={`lesson-breadcrumb${className ? ` ${className}` : ''}`}>
      <SiteLink to="/courses" aria-label="Accueil" className="inline-flex items-center">
        <BrandIcon name="home" />
      </SiteLink>
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <Fragment key={`${i}-${item.label}`}>
            <span aria-hidden="true">›</span>
            {item.to && !last ? (
              <SiteLink to={item.to}>{item.label}</SiteLink>
            ) : (
              <span aria-current={last ? 'page' : undefined}>{item.label}</span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
