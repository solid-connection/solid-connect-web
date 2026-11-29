import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@solid-connect/ui/select";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

const meta = {
  title: "Design System/Select",
  component: Select,
  render: (args) => (
    <Select {...args}>
      <SelectTrigger aria-label="소속 대학">
        <SelectValue placeholder="소속 대학 선택" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>소속 대학</SelectLabel>
          <SelectItem value="inha">인하대</SelectItem>
          <SelectItem value="kyunghee">경희대</SelectItem>
          <SelectItem value="closed" disabled>
            모집 종료
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("combobox", { name: "소속 대학" }),
      portal = within(canvasElement.ownerDocument.body);
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(portal.getByRole("listbox")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await userEvent.click(await portal.findByRole("option", { name: "경희대" }));
    await expect(trigger).toHaveTextContent("경희대");
  },
};
export const Disabled: Story = { args: { disabled: true, defaultValue: "inha" } };
