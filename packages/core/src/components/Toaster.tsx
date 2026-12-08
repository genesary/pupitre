import { Toaster as UiToaster } from '@pupitre/ui/components/ui/sonner';

import { BrandIcon } from './BrandIcon';

/** The toasts of both apps, with the icons of layouts/App.astro (lib/branding.ts). */
export function Toaster() {
  return (
    <UiToaster
      icons={{
        success: <BrandIcon name="toast.success" />,
        info: <BrandIcon name="toast.info" />,
        warning: <BrandIcon name="toast.warning" />,
        error: <BrandIcon name="toast.error" />,
      }}
    />
  );
}
