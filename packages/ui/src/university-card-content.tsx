import clsx from "clsx";
import type { ReactNode } from "react";

type UniversityCardContentProps = {
  variant?: "compact" | "catalog";
  titleId: string;
  title: string;
  location: string;
  capacity?: string;
  requirements: string[];
  logo: ReactNode;
};

export function UniversityCardContent({
  variant = "compact",
  titleId,
  title,
  location,
  capacity,
  requirements,
  logo,
}: UniversityCardContentProps) {
  const catalog = variant === "catalog";
  return (
    <div
      className={clsx(
        "relative h-[91px] w-full overflow-hidden rounded-lg border border-solid border-k-100 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/10",
        catalog && "transition-transform md:h-[112px]",
      )}
    >
      <div
        className={clsx(
          "flex justify-between px-5 py-3.5",
          catalog ? "h-full items-center gap-4 md:px-6 md:py-5" : "gap-2",
        )}
      >
        <div className={clsx("flex min-w-0 gap-[23.5px]", catalog ? "md:gap-5" : "flex-1")}>
          <div className="flex shrink-0 items-center">{logo}</div>
          <div className={clsx("flex min-w-0 flex-col", !catalog && "flex-1")}>
            <span
              id={titleId}
              title={title}
              className={clsx("truncate text-k-700 typo-bold-4", catalog && "md:typo-bold-3")}
            >
              {title}
            </span>
            <div className="flex items-center gap-2.5">
              <span className={clsx("text-k-500 typo-medium-4", catalog && "truncate md:typo-medium-3")}>
                {location}
              </span>
              {capacity && (
                <span className={clsx("text-primary typo-sb-11", catalog && "shrink-0 md:typo-sb-10")}>{capacity}</span>
              )}
            </div>
            <div className={clsx("flex gap-4", catalog && "md:mt-1")}>
              {requirements.map((label, index) => (
                <span
                  key={`${label}-${index}`}
                  className={clsx("whitespace-nowrap text-primary typo-sb-11", catalog && "md:typo-sb-10")}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M9.70492 6L8.29492 7.41L12.8749 12L8.29492 16.59L9.70492 18L15.7049 12L9.70492 6Z"
              fill="black"
              fillOpacity="0.54"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
