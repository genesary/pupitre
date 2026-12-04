import type { ReactNode } from 'react';
import { brandIcon } from '@pupitre/ui/lib/branding';
import { cn } from '@pupitre/ui/lib/utils';

// Loading and error states shared by the pages, with the markup of the Astro pages.
// Each node has a data-slot for the theme; the caller's class is merged last.

export function LoadingState({ label = 'Chargement…', className }: { label?: string; className?: string }) {
  return (
    <div data-slot="loading-state" className={cn('loading-state', className)}>
      <div data-slot="loading-state-spinner" className="spinner" />
      <span data-slot="loading-state-label">{label}</span>
    </div>
  );
}

type LoadErrorProps = {
  error: Error;
  onRetry: () => void;
  icon?: ReactNode;
  className?: string;
};

export function LoadError({ error, onRetry, icon = brandIcon('page.error'), className }: LoadErrorProps) {
  return (
    <div data-slot="load-error" className={cn('text-center py-34 px-12.75', className)}>
      <div data-slot="load-error-icon" className="text-(length:--text-hero) mb-6.5">
        {icon}
      </div>
      <h2 data-slot="load-error-title" className="text-(length:--text-title) mb-compact">
        Impossible de charger la page
      </h2>
      <p data-slot="load-error-message" className="text-ink-muted text-(length:--text-body) mb-10.5">
        {error.message}
      </p>
      <button data-slot="load-error-retry" className="btn btn-primary" onClick={onRetry}>
        Réessayer
      </button>
    </div>
  );
}
