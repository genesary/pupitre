import { Toaster as Sonner, type ToasterProps } from "sonner"

// sonner, unstyled and dressed with the pupitre toast classes (components.css:
// .toast, .toast-success…), bottom right, 4 s. The icons come from the caller (`icons`).
// sonner takes no data attribute: the wrapper carries data-slot and stays out of the layout.
const Toaster = (props: ToasterProps) => (
  <div data-slot="toaster" className="contents">
    <Sonner
      position="bottom-right"
      offset="var(--spacing-card)"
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
  </div>
)

export { Toaster }
