import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(0,0,0,0.12),0_2px_4px_rgba(0,0,0,0.08)] hover:bg-primary/90 hover:shadow-[0_2px_4px_rgba(0,0,0,0.16),0_3px_6px_rgba(0,0,0,0.10)] active:shadow-[0_1px_2px_rgba(0,0,0,0.10)] transition-all",
        destructive:
          "bg-destructive text-destructive-foreground shadow-[0_1px_2px_rgba(0,0,0,0.12),0_2px_4px_rgba(0,0,0,0.08)] hover:bg-destructive/90 hover:shadow-[0_2px_4px_rgba(0,0,0,0.16),0_3px_6px_rgba(0,0,0,0.10)] active:shadow-[0_1px_2px_rgba(0,0,0,0.10)] transition-all",
        outline:
          "border border-border bg-background shadow-[0_1px_2px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] hover:bg-accent hover:text-accent-foreground hover:shadow-[0_2px_4px_rgba(0,0,0,0.08),0_2px_6px_rgba(0,0,0,0.05)] active:shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-all",
        secondary:
          "bg-secondary text-secondary-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.05)] hover:bg-secondary/80 hover:shadow-[0_2px_4px_rgba(0,0,0,0.10),0_2px_6px_rgba(0,0,0,0.06)] active:shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-all",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
