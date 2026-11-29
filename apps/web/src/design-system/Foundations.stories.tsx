import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";

const meta = { title: "Design System/Foundations" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function Sample({ token, children }: { token: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      {children}
      <code>{token}</code>
    </div>
  );
}
export const Colors: Story = {
  render: () => (
    <div className="grid gap-3">
      {[
        ["primary", "bg-primary"],
        ["secondary", "bg-secondary"],
        ["k-50", "bg-k-50"],
        ["k-300", "bg-k-300"],
        ["k-500", "bg-k-500"],
        ["k-900", "bg-k-900"],
      ].map(([token, style]) => (
        <Sample key={token} token={token}>
          <span className={`block h-9 w-16 rounded ${style}`} />
        </Sample>
      ))}
    </div>
  ),
};
export const Typography: Story = {
  render: () => (
    <div className="grid gap-4">
      {["typo-bold-1", "typo-bold-4", "typo-sb-9", "typo-medium-3", "typo-regular-2"].map((token) => (
        <Sample key={token} token={token}>
          <span className={token}>파견 학교 찾기</span>
        </Sample>
      ))}
    </div>
  ),
};
