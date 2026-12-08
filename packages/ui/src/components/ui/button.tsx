import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-compact rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:shadow-(--shadow-focus) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-info disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-8.5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
        outline:
          "border-thin border-input bg-background shadow-(--shadow-sm) hover:bg-accent hover:text-accent-foreground dark:bg-line/30 dark:hover:bg-line/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary-ink underline-offset-4 hover:underline",
      },
      size: {
        default: "h-19 px-8.5 py-4.25 has-[>svg]:px-6.5",
        xs: "h-12.75 gap-2 rounded-md px-4.25 text-xs has-[>svg]:px-3.25 [&_svg:not([class*='size-'])]:size-6.5",
        sm: "h-17 gap-3.25 rounded-md px-6.5 has-[>svg]:px-5.25",
        lg: "h-21.25 rounded-md px-12.75 has-[>svg]:px-8.5",
        icon: "size-19",
        "icon-xs": "size-12.75 rounded-md [&_svg:not([class*='size-'])]:size-6.5",
        "icon-sm": "size-17",
        "icon-lg": "size-21.25",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
