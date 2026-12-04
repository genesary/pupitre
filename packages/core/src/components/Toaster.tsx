import { Toaster as UiToaster } from '@pupitre/ui/components/ui/sonner';

import { brandIcon } from '../lib/branding';

/** The toasts of both apps, with the icons of layouts/App.astro (lib/branding.ts). */
export function Toaster() {
  return (
    <UiToaster
      icons={{
        success: <span>{brandIcon('toast.success')}</span>,
        info: <span>{brandIcon('toast.info')}</span>,
        warning: <span>{brandIcon('toast.warning')}</span>,
        error: <span>{brandIcon('toast.error')}</span>,
      }}
    />
  );
}
