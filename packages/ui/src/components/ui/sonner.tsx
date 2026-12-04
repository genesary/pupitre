import { Toaster as Sonner, type ToasterProps } from "sonner"

// sonner, unstyled and dressed with the pupitre toast classes (components.css:
// .toast, .toast-success…), bottom right, 4 s. The icons come from the caller (`icons`).
const Toaster = (props: ToasterProps) => (
  <Sonner
    position="bottom-right"
    offset="calc(var(--spacing) * 12.25)"
    duration={4000}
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
