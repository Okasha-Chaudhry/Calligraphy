import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { DURATION } from "@/lib/motion";

const buttonVariants = cva(
  "inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded font-mono text-label uppercase transition-colors duration-fast ease-premium disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-ink text-canvas hover:bg-gold",
        gold: "bg-gold text-canvas shadow-gold hover:bg-gold-hover",
        outline: "border border-border-strong bg-transparent text-ink hover:border-gold hover:text-gold",
        ghost: "text-ink-muted hover:text-ink",
        link: "bg-transparent font-editorial normal-case italic text-ink underline decoration-gold-line underline-offset-4 hover:text-gold",
      },
      size: {
        default: "px-8 py-3",
        sm: "px-5 py-2 text-body-sm",
        full: "w-full px-8 py-3",
      },
    },
    compoundVariants: [{ variant: "link", size: ["default", "sm", "full"], class: "min-h-0 w-auto rounded-none p-0" }],
    defaultVariants: { variant: "primary", size: "default" },
  }
);

type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd"
>;

export interface ButtonProps extends NativeButtonProps, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const MotionButton = motion.button;
const MotionSlot = motion.create(Slot);

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, ...props }, ref) => {
  const Comp = asChild ? MotionSlot : MotionButton;
  return (
    <Comp
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: DURATION.instant }}
      {...props}
    />
  );
});
Button.displayName = "Button";
