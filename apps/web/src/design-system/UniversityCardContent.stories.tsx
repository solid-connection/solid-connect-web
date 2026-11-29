import { UniversityCardContent } from "@solid-connect/ui/university-card-content";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

const meta = {
  title: "Design System/UniversityCardContent",
  component: UniversityCardContent,
  args: {
    title: "인하대학교",
    titleId: "school-name",
    location: "대한민국 | 아시아권",
    capacity: "모집 3명",
    requirements: ["TOEFL 80", "IELTS 6"],
    logo: <img alt="" width={56} height={56} src="/images/univs/inha.png" />,
  },
} satisfies Meta<typeof UniversityCardContent>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Compact: Story = {};
export const Catalog: Story = { args: { variant: "catalog" } };
export const WithoutCapacity: Story = { args: { capacity: undefined, requirements: [] } };
