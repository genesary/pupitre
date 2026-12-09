import type { ReactNode } from 'react';

import { cn } from '../lib/utils';

// The block of the « Accès refusé » and « Page introuvable » pages, with the markup of the
// pupitre admin pages. Each node has a data-slot for the theme; the caller's class is merged last.

export type MessagePageProps = {
  icon: ReactNode;
  title: string;
  text: string;
  /** The way out, e.g. a link back to the catalogue. */
  action?: ReactNode;
  className?: string;
};

export function MessagePage({ icon, title, text, action, className }: MessagePageProps) {
  return (
    <div data-slot="message-page" className={cn('forbidden-page', className)}>
      <div data-slot="message-page-content" className="forbidden-content">
        <div data-slot="message-page-icon" aria-hidden="true" className="forbidden-icon">
          {icon}
        </div>
        <h2 data-slot="message-page-title" className="forbidden-title">
          {title}
        </h2>
        <p data-slot="message-page-text" className="text-soft text-sm forbidden-text">
          {text}
        </p>
        {action}
      </div>
    </div>
  );
}
