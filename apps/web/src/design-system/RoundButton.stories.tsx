import { RoundButton } from "@solid-connect/ui/round-button";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

const meta = {
  title: "Design System/RoundButton",
  component: RoundButton,
  args: { children: "문의하기", type: "button" },
} satisfies Meta<typeof RoundButton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Disabled: Story = { args: { variant: "inactive", disabled: true } };
