import { ChoiceChip } from "@solid-connect/ui/choice-chip";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";

const meta = {
  title: "Design System/ChoiceChip",
  component: ChoiceChip,
  args: { children: "인하대", selected: true },
} satisfies Meta<typeof ChoiceChip>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const SingleSelection: Story = {
  render: function UniversityChoices() {
    const [choice, setChoice] = useState("인하대");
    return (
      <div className="flex gap-2">
        {["인하대", "경희대"].map((name) => (
          <ChoiceChip key={name} selected={choice === name} onClick={() => setChoice(name)}>
            {name}
          </ChoiceChip>
        ))}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      target = canvas.getByRole("button", { name: "경희대" });
    await userEvent.click(target);
    await userEvent.keyboard(" ");
    await expect(target).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("button", { name: "인하대" })).toHaveAttribute("aria-pressed", "false");
  },
};
