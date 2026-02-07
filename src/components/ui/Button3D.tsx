import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const button3DVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 relative overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_6px_0_hsl(var(--primary)/0.4),0_8px_20px_hsl(var(--primary)/0.3)] hover:shadow-[0_4px_0_hsl(var(--primary)/0.4),0_6px_15px_hsl(var(--primary)/0.3)] active:shadow-[0_2px_0_hsl(var(--primary)/0.4),0_3px_8px_hsl(var(--primary)/0.3)] hover:translate-y-[2px] active:translate-y-[4px]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-[0_6px_0_hsl(var(--destructive)/0.4),0_8px_20px_hsl(var(--destructive)/0.3)] hover:shadow-[0_4px_0_hsl(var(--destructive)/0.4),0_6px_15px_hsl(var(--destructive)/0.3)] active:shadow-[0_2px_0_hsl(var(--destructive)/0.4),0_3px_8px_hsl(var(--destructive)/0.3)] hover:translate-y-[2px] active:translate-y-[4px]",
        outline:
          "border-2 border-primary bg-background text-primary shadow-[0_4px_0_hsl(var(--primary)/0.2)] hover:shadow-[0_2px_0_hsl(var(--primary)/0.2)] hover:bg-primary/5 hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none",
        secondary:
          "bg-secondary text-secondary-foreground shadow-[0_4px_0_hsl(var(--secondary-foreground)/0.1),0_6px_15px_hsl(var(--secondary-foreground)/0.1)] hover:shadow-[0_2px_0_hsl(var(--secondary-foreground)/0.1)] hover:translate-y-[2px] active:translate-y-[4px]",
        ghost:
          "hover:bg-accent hover:text-accent-foreground hover:scale-105 active:scale-95",
        link: "text-primary underline-offset-4 hover:underline",
        glow:
          "bg-primary text-primary-foreground shadow-[0_0_20px_hsl(var(--primary)/0.5),0_6px_0_hsl(var(--primary)/0.4)] hover:shadow-[0_0_30px_hsl(var(--primary)/0.7),0_4px_0_hsl(var(--primary)/0.4)] hover:translate-y-[2px] active:translate-y-[4px]",
        gradient:
          "bg-gradient-to-r from-primary via-primary/80 to-accent text-primary-foreground shadow-[0_6px_0_hsl(var(--primary)/0.4),0_8px_25px_hsl(var(--accent)/0.4)] hover:shadow-[0_4px_0_hsl(var(--primary)/0.4),0_6px_20px_hsl(var(--accent)/0.4)] hover:translate-y-[2px] active:translate-y-[4px]",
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
  }
);

export interface Button3DProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button3DVariants> {
  asChild?: boolean;
}

const Button3D = React.forwardRef<HTMLButtonElement, Button3DProps>(
  ({ className, variant, size, asChild = false, children, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot
          className={cn(button3DVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        />
      );
    }

    return (
      <motion.button
        className={cn(button3DVariants({ variant, size, className }))}
        ref={ref}
        whileHover={{ scale: variant === "ghost" ? 1.05 : 1 }}
        whileTap={{ scale: 0.98 }}
        {...(props as any)}
      >
        {/* Shine effect overlay */}
        <span className="absolute inset-0 overflow-hidden rounded-lg pointer-events-none">
          <span className="absolute -inset-full top-0 block w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 group-hover:animate-shine" />
        </span>
        {children}
      </motion.button>
    );
  }
);
Button3D.displayName = "Button3D";

export { Button3D, button3DVariants };
