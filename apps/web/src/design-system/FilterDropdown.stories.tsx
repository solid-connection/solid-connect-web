import { FilterDropdown } from "@solid-connect/ui/filter-dropdown";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

const meta = {
  title: "Design System/FilterDropdown",
  component: FilterDropdown,
  args: {
    options: [
      { value: "asia", label: "아시아" },
      { value: "europe", label: "유럽" },
    ],
    value: "",
    onChange: fn(),
    placeholder: "대륙",
    placeholderSelect: "전체",
  },
} satisfies Meta<typeof FilterDropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const KeyboardSelection: Story = {
  render: function Dropdown(args) {
    const [value, setValue] = useState(args.value);
    return (
      <FilterDropdown
        {...args}
        value={value}
        onChange={(next) => {
          setValue(next);
          args.onChange(next);
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /대륙/ });
    await userEvent.click(trigger);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "아시아" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(args.onChange).toHaveBeenCalledWith("asia");
    await expect(trigger).toHaveTextContent("아시아");
    await expect(trigger).toHaveFocus();
  },
};
