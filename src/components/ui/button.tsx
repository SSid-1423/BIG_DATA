import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 transition-all duration-200 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_4px_0_hsl(var(--primary)/0.4),0_6px_20px_hsl(var(--primary)/0.25)] hover:shadow-[0_2px_0_hsl(var(--primary)/0.4),0_4px_12px_hsl(var(--primary)/0.25)] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-[0_0px_0_hsl(var(--primary)/0.4)]",
        destructive: "bg-destructive text-destructive-foreground shadow-[0_4px_0_hsl(var(--destructive)/0.4)] hover:shadow-[0_2px_0_hsl(var(--destructive)/0.4)] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none",
        outline: "border-2 border-primary bg-background text-primary shadow-[0_3px_0_hsl(var(--primary)/0.15)] hover:bg-primary/5 hover:shadow-[0_1px_0_hsl(var(--primary)/0.15)] hover:translate-y-[2px] active:translate-y-[3px] active:shadow-none",
        secondary: "bg-secondary text-secondary-foreground shadow-[0_3px_0_hsl(var(--secondary-foreground)/0.1)] hover:shadow-[0_1px_0_hsl(var(--secondary-foreground)/0.1)] hover:translate-y-[2px] active:translate-y-[3px]",
        ghost: "hover:bg-accent hover:text-accent-foreground hover:scale-[1.02]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 rounded-md px-4 text-xs",
        lg: "h-12 rounded-lg px-8 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
