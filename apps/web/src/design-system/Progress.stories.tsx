import { Progress } from "@solid-connect/ui/progress";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";

const meta = {
  title: "Design System/Progress",
  component: Progress,
  args: { value: 40, "aria-label": "프로필 작성률" },
  decorators: [
    (Story) => (
      <div className="px-6 pt-8">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;
export const InProgress: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("progressbar", { name: "프로필 작성률" })).toHaveAttribute(
      "aria-valuenow",
      "40",
    );
  },
};
export const Start: Story = { args: { value: 0 } };
export const Complete: Story = { args: { value: 100 } };
export const WithoutMarker: Story = { args: { showPercentage: false, showIndicator: false } };

export const CustomMaximum: Story = {
  args: { value: 1, max: 4 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("25%")).toBeVisible();
    await expect(canvas.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "4");
  },
};
export const Indeterminate: Story = { args: { value: null } };
