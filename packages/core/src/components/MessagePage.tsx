import type { ReactNode } from 'react';
import { cn } from '@pupitre/ui/lib/utils';

import { SiteLink } from './SiteLink';

// The block of the « Accès refusé » and « Page introuvable » pages, with the markup of the
// pupitre admin pages. Each node has a data-slot for the theme; the caller's class is merged last.

export type MessagePageProps = {
  icon: ReactNode;
  title: string;
  text: string;
  className?: string;
};

export function MessagePage({ icon, title, text, className }: MessagePageProps) {
  return (
    <div data-slot="message-page" className={cn('forbidden-page', className)}>
      <div data-slot="message-page-content" className="forbidden-content">
        <div data-slot="message-page-icon" className="forbidden-icon">
          {icon}
        </div>
        <h2 data-slot="message-page-title" className="forbidden-title">
          {title}
        </h2>
        <p data-slot="message-page-text" className="text-soft text-sm forbidden-text">
          {text}
        </p>
        <SiteLink to="/courses" data-slot="message-page-link" className="btn btn-primary">
          Retour au catalogue
        </SiteLink>
      </div>
    </div>
  );
}
