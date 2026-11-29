import { FormInput } from "@solid-connect/ui/form-input";
import { FormLabel } from "@solid-connect/ui/label";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = {
  title: "Design System/FormLabel",
  component: FormLabel,
  args: { children: "학교 이메일" },
} satisfies Meta<typeof FormLabel>;
export default meta;
export const AssociatedField: StoryObj<typeof meta> = {
  render: (args) => (
    <div>
      <FormLabel {...args} htmlFor="school-email" />
      <FormInput id="school-email" type="email" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("학교 이메일"));
    await expect(canvas.getByRole("textbox", { name: "학교 이메일" })).toHaveFocus();
  },
};
