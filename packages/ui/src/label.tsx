"use client";

import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "./cn";

const labelVariants = cva("peer-disabled:cursor-not-allowed peer-disabled:opacity-70", {
  variants: { variant: { default: "text-sm font-medium leading-none", form: "typo-sb-7" } },
  defaultVariants: { variant: "default" },
});

const Label = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>
>(({ className, variant, ...props }, ref) => (
  <LabelPrimitive.Root ref={ref} className={cn(labelVariants({ variant }), className)} {...props} />
));
Label.displayName = LabelPrimitive.Root.displayName;

const FormLabel = React.forwardRef<
  React.ComponentRef<typeof Label>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>((props, ref) => <Label {...props} ref={ref} variant="form" />);
FormLabel.displayName = "FormLabel";

export { FormLabel, Label };
