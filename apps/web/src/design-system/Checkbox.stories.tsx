import { Checkbox } from "@solid-connect/ui/checkbox";
import { FormLabel } from "@solid-connect/ui/label";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = {
  title: "Design System/Checkbox",
  component: Checkbox,
  render: (args) => (
    <div className="flex items-center gap-2">
      <Checkbox id="terms" {...args} />
      <FormLabel htmlFor="terms">이용약관 동의</FormLabel>
    </div>
  ),
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      box = canvas.getByRole("checkbox", { name: "이용약관 동의" });
    await userEvent.click(canvas.getByText("이용약관 동의"));
    await expect(box).toBeChecked();
    box.focus();
    await userEvent.keyboard(" ");
    await expect(box).not.toBeChecked();
  },
};
export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };
