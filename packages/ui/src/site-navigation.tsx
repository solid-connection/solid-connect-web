import clsx from "clsx";
import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from "react";

export type SiteNavigationLinkProps = Pick<
  ComponentPropsWithoutRef<"a">,
  "children" | "className" | "aria-label" | "aria-current"
> & { href: string };
type Props = {
  placement: "desktop" | "bottom";
  items: { href: string; label: string; icon: ReactNode; active: boolean }[];
  homeIcon: ReactNode;
  linkComponent?: "a" | ComponentType<SiteNavigationLinkProps>;
};

export function SiteNavigation({ placement, items, homeIcon, linkComponent: Link = "a" }: Props) {
  const desktop = placement === "desktop";
  const links = items.map(({ href, label, icon, active }) => (
    <Link
      key={href}
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={`${label} 페이지로 이동`}
      className={
        desktop
          ? clsx(
              "flex h-[70px] flex-col items-center justify-center gap-1 rounded-2xl text-center transition-colors typo-medium-5",
              active ? "bg-primary-100 text-primary" : "text-k-500 hover:bg-k-50 hover:text-k-700",
            )
          : clsx(
              "flex flex-[1_0_0] flex-col items-center self-stretch px-3 pb-2 pt-1.5 no-underline",
              active ? "text-primary" : "text-magic-nav-inactive",
            )
      }
    >
      {icon}
      <span
        className={
          desktop
            ? undefined
            : clsx("text-center font-serif tracking-[0.4px] typo-regular-4", active ? "text-primary" : "text-black/60")
        }
      >
        {label}
      </span>
    </Link>
  ));
  if (!desktop)
    return (
      <nav
        aria-label="하단 메뉴"
        className="fixed bottom-0 flex h-[56px] w-full max-w-app bg-white shadow-magic-bottom-nav md:hidden"
      >
        {links}
      </nav>
    );
  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed inset-y-0 left-0 z-40 hidden w-[88px] flex-col border-r border-k-100 bg-white px-3 py-4 md:flex"
    >
      <Link
        href="/"
        aria-label="홈으로 이동"
        className="flex h-14 w-full items-center justify-center rounded-2xl bg-primary text-k-0"
      >
        {homeIcon}
      </Link>
      <div className="mt-6 flex flex-1 flex-col gap-2">{links}</div>
    </nav>
  );
}
