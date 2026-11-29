import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "./cn";

const inputVariants = cva(
  "border-input flex w-full px-3.5 py-2.5 rounded-md shadow-sm transition-colors placeholder:text-muted-foreground" +
    " file:text-foreground file:border-0 file:bg-transparent" +
    " focus-visible:outline-none focus-visible:ring-ring focus-visible:ring-1" +
    " disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-transparent border",
        gray: "bg-k-50 text-primary border-none typo-sb-9 placeholder:text-k-200",
      },
      text: {
        default: "typo-regular-1 file:typo-regular-2 file:typo-medium-2",
      },
    },
    defaultVariants: {
      variant: "default",
      text: "default",
    },
  },
);

export interface FormInputProps
  extends React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {}

const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ className, type, variant, text, ...props }, ref) => {
    return <input type={type} className={cn(inputVariants({ className, variant, text }))} ref={ref} {...props} />;
  },
);
FormInput.displayName = "FormInput";

export { FormInput };
