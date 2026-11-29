"use client";

import * as ProgressPrimitive from "@radix-ui/react-progress";
import * as React from "react";
import { cn } from "./cn";

interface ExtendedProgressProps extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  showPercentage?: boolean;
  percentageClassName?: string;
  showIndicator?: boolean;
}

const Progress = React.forwardRef<React.ElementRef<typeof ProgressPrimitive.Root>, ExtendedProgressProps>(
  (
    { className, value, max = 100, showPercentage = true, percentageClassName, showIndicator = true, ...props },
    ref,
  ) => {
    const limit = Number.isFinite(max) && max > 0 ? max : 100;
    const current = typeof value === "number" && value >= 0 && value <= limit ? value : null;
    const percentage = current === null ? 0 : (current / limit) * 100;
    return (
      <div className="relative">
        {showPercentage && current !== null && (
          <div
            className={cn("absolute -top-5 text-primary transition-all typo-medium-4", percentageClassName)}
            style={{
              left: `${percentage}%`,
              transform: `translateX(-50%)`,
            }}
          >
            {Math.round(percentage)}%
          </div>
        )}
        <ProgressPrimitive.Root
          ref={ref}
          value={current}
          max={limit}
          className={cn("relative h-[0.3125rem] w-full overflow-hidden rounded-full bg-k-100", className)}
          {...props}
        >
          <ProgressPrimitive.Indicator
            className="h-full w-full flex-1 bg-primary transition-all"
            style={{ transform: `translateX(-${100 - percentage}%)` }}
          />
        </ProgressPrimitive.Root>
        {showIndicator && current !== null && (
          <div
            className="absolute top-1/2 h-2.5 w-2.5 rounded-full bg-primary shadow-sm"
            style={{
              left: `${percentage}%`,
              transform: `translate(-50%, -50%)`,
            }}
          />
        )}
      </div>
    );
  },
);
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
