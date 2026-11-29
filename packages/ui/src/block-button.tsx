import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "./cn";

const blockBtnVariants = cva("h-13 w-full min-w-80 max-w-screen-sm rounded-lg flex items-center justify-center", {
  variants: {
    variant: {
      default: "bg-primary hover:bg-primary/90 disabled:bg-k-100",
      secondary: "bg-secondary hover:bg-secondary/90 disabled:bg-k-100",
    },
    text: {
      default: "typo-medium-1 text-white",
    },
  },
  defaultVariants: {
    variant: "default",
    text: "default",
  },
});

export interface BlockButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof blockBtnVariants> {
  onClick: () => void;
  children: React.ReactNode;
}

const BlockButton = React.forwardRef<HTMLButtonElement, BlockButtonProps>(
  ({ className, variant, text, children, ...props }, ref) => {
    return (
      <button ref={ref} className={cn(blockBtnVariants({ variant, text, className }))} {...props}>
        <span>{children}</span>
      </button>
    );
  },
);
BlockButton.displayName = "BlockButton";

export { BlockButton };
