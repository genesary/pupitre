import type { ReactNode } from 'react';

import { SiteLink } from './SiteLink';

// The block of the « Accès refusé » and « Page introuvable » pages, with the markup of the
// pupitre admin pages. Each part takes a class, with pupitre's as default.

export type MessagePageProps = {
  icon: ReactNode;
  title: string;
  text: string;
  className?: string;
  contentClassName?: string;
  iconClassName?: string;
  titleClassName?: string;
  textClassName?: string;
  linkClassName?: string;
};

export function MessagePage({
  icon,
  title,
  text,
  className = 'forbidden-page',
  contentClassName = 'forbidden-content',
  iconClassName = 'forbidden-icon',
  titleClassName = 'forbidden-title',
  textClassName = 'text-soft text-sm forbidden-text',
  linkClassName = 'btn btn-primary',
}: MessagePageProps) {
  return (
    <div className={className}>
      <div className={contentClassName}>
        <div className={iconClassName}>{icon}</div>
        <h2 className={titleClassName}>{title}</h2>
        <p className={textClassName}>{text}</p>
        <SiteLink to="/courses" className={linkClassName}>
          Retour au catalogue
        </SiteLink>
      </div>
    </div>
  );
}
