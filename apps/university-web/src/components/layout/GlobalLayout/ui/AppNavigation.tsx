"use client";

import { SiteNavigation, type SiteNavigationLinkProps } from "@solid-connect/ui/site-navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCloud } from "@/public/svgs/home";
import { NAV_ITEMS } from "./BottomNavigation/constant/NAV_ITEMS";
import isRouteActive from "./BottomNavigation/lib/isRouteActive";
import DegreeHat from "./BottomNavigation/ui/DegreeHat";
import EditTwo from "./BottomNavigation/ui/EditTwo";
import Home from "./BottomNavigation/ui/Home";
import Human from "./BottomNavigation/ui/Human";
import WhatsNew from "./BottomNavigation/ui/WhatsNew";

const ICON_COMPONENTS = {
  university: DegreeHat,
  community: EditTwo,
  home: Home,
  mentor: WhatsNew,
  my: Human,
} as const;

const mainWebOrigin = process.env.NEXT_PUBLIC_WEB_URL?.replace(/\/$/, "");
function SiteLink({ href, ...props }: SiteNavigationLinkProps) {
  if (href.startsWith("/university")) return <Link href={href} {...props} />;
  const mainHref = mainWebOrigin ? mainWebOrigin + (href === "/" ? "" : href) : href;
  return <a href={mainHref} {...props} />;
}
export default function AppNavigation({ placement }: { placement: "desktop" | "bottom" }) {
  const pathname = usePathname();
  const items = NAV_ITEMS.map(({ route, text, iconType }) => {
    const Icon = ICON_COMPONENTS[iconType];
    return { href: route, label: text, icon: <Icon />, active: isRouteActive(pathname, route) };
  });
  if (placement === "bottom" && !items.some((item) => item.active)) return null;
  return <SiteNavigation placement={placement} items={items} homeIcon={<IconCloud />} linkComponent={SiteLink} />;
}
