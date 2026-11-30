import { FilterChips } from "@solid-connect/ui/filter-chips";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

const meta = {
  title: "Design System/FilterChips",
  component: FilterChips,
  args: { choices: ["미주권", "유럽권", "아시아권"], choice: null, setChoice: fn() },
} satisfies Meta<typeof FilterChips>;
export default meta;
export const Toggle: StoryObj<typeof meta> = {
  render: function Filters(args) {
    const [choice, setChoice] = useState(args.choice);
    return <FilterChips {...args} choice={choice} setChoice={setChoice} />;
  },
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByRole("button", { name: "유럽권" });
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  },
};
