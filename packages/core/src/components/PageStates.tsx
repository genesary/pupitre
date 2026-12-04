import type { ReactNode } from 'react';
import { brandIcon } from '@pupitre/ui/lib/branding';

// Loading and error states shared by the pages,
// with the markup of the Astro pages. Each part takes a class, with pupitre's as default.

type LoadingStateProps = {
  label?: string;
  className?: string;
  spinnerClassName?: string;
};

export function LoadingState({ label = 'Chargement…', className = 'loading-state', spinnerClassName = 'spinner' }: LoadingStateProps) {
  return (
    <div className={className}>
      <div className={spinnerClassName} />
      <span>{label}</span>
    </div>
  );
}

type LoadErrorProps = {
  error: Error;
  onRetry: () => void;
  icon?: ReactNode;
  className?: string;
  iconClassName?: string;
  titleClassName?: string;
  messageClassName?: string;
  buttonClassName?: string;
};

export function LoadError({
  error,
  onRetry,
  icon = brandIcon('page.error'),
  className = 'text-center py-34 px-12.75',
  iconClassName = 'text-(length:--text-hero) mb-6.5',
  titleClassName = 'text-(length:--text-title) mb-compact',
  messageClassName = 'text-ink-muted text-(length:--text-body) mb-10.5',
  buttonClassName = 'btn btn-primary',
}: LoadErrorProps) {
  return (
    <div className={className}>
      <div className={iconClassName}>{icon}</div>
      <h2 className={titleClassName}>Impossible de charger la page</h2>
      <p className={messageClassName}>{error.message}</p>
      <button className={buttonClassName} onClick={onRetry}>
        Réessayer
      </button>
    </div>
  );
}
