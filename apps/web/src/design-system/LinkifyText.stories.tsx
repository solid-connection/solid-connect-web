import { LinkifyText } from "@solid-connect/ui/linkify-text";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";

const meta = {
  title: "Design System/LinkifyText",
  component: LinkifyText,
  args: { children: "모집 요강은 https://example.org/apply 에서 확인하세요." },
} satisfies Meta<typeof LinkifyText>;
export default meta;
export const AddressInText: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("href", "https://example.org/apply");
  },
};
