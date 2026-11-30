import { SiteNavigation } from "@solid-connect/ui/site-navigation";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DegreeHat from "@/components/layout/GlobalLayout/ui/BottomNavigation/ui/DegreeHat";
import Home from "@/components/layout/GlobalLayout/ui/BottomNavigation/ui/Home";
import { IconCloud } from "@/public/svgs/home";

const meta = {
  title: "Design System/SiteNavigation",
  component: SiteNavigation,
  parameters: { layout: "fullscreen" },
  args: {
    placement: "desktop",
    homeIcon: <IconCloud />,
    items: [
      { href: "/", label: "홈", icon: <Home />, active: true },
      { href: "/university", label: "학교", icon: <DegreeHat />, active: false },
    ],
  },
} satisfies Meta<typeof SiteNavigation>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Bottom: Story = {
  args: { placement: "bottom" },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
