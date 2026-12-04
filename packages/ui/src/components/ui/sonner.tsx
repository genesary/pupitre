import { Toaster as Sonner, type ToasterProps } from "sonner"

import { brandIcon } from "../../lib/branding"

// sonner, unstyled and dressed with the pupitre toast classes (components.css:
// .toast, .toast-success…) and icons of layouts/App.astro, bottom right, 4 s.
const Toaster = (props: ToasterProps) => (
  <Sonner
    position="bottom-right"
    offset="calc(var(--spacing) * 12.25)"
    duration={4000}
    icons={{
      success: <span>{brandIcon("toast.success")}</span>,
      info: <span>{brandIcon("toast.info")}</span>,
      warning: <span>{brandIcon("toast.warning")}</span>,
      error: <span>{brandIcon("toast.error")}</span>,
    }}
    toastOptions={{
      unstyled: true,
      classNames: {
        toast: "toast",
        default: "toast-info",
        info: "toast-info",
        success: "toast-success",
        warning: "toast-warning",
        error: "toast-error",
      },
    }}
    {...props}
  />
)

export { Toaster }
