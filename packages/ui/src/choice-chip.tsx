import type { ComponentPropsWithoutRef } from "react";
import { cn } from "./cn";

type Props = Omit<ComponentPropsWithoutRef<"button">, "aria-pressed"> & {
  selected: boolean;
  tone?: "subtle" | "strong" | "plain";
};

export function ChoiceChip({ selected, tone = "subtle", type = "button", className, ...props }: Props) {
  return (
    <button
      {...props}
      type={type}
      aria-pressed={selected}
      className={cn(
        "whitespace-nowrap rounded-full border px-4 py-2 transition-colors",
        selected
          ? "border-primary bg-primary-100 text-primary-900"
          : {
              subtle: "border-k-50 bg-k-50 text-k-300 hover:border-k-100 hover:bg-k-100",
              strong: "border-k-100 bg-k-50 text-k-500 hover:border-k-200 hover:bg-k-100",
              plain: "border-k-50 bg-k-50 text-k-300",
            }[tone],
        className,
      )}
    />
  );
}
