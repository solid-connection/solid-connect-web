import { ScrollToTop } from "@solid-connect/ui/scroll-to-top";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

const meta = {
  title: "Design System/ScrollToTop",
  component: ScrollToTop,
  parameters: { layout: "fullscreen" },
  args: { scrollYThreshold: 100 },
} satisfies Meta<typeof ScrollToTop>;
export default meta;
export const LongPage: StoryObj<typeof meta> = {
  render: (args) => (
    <div className="min-h-[220vh] p-6">
      <p>아래로 스크롤하면 맨 위로 이동하는 버튼이 나타납니다.</p>
      <ScrollToTop {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const view = canvasElement.ownerDocument.defaultView!;
    view.scrollTo(0, 320);
    const button = await within(canvasElement).findByRole("button", { name: "Scroll to top" });
    await userEvent.click(button);
    await waitFor(() => expect(view.scrollY).toBe(0));
  },
};
