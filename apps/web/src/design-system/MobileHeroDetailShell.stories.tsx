import { MobileHeroDetailShell } from "@solid-connect/ui";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

const meta = {
  title: "Design System/MobileHeroDetailShell",
  component: MobileHeroDetailShell,
  args: {
    title: "인하대학교",
    subtitle: "대한민국 인천",
    background: <img className="h-full w-full object-cover" alt="" src="/images/region_asia.jpeg" />,
    logo: <img alt="" width={48} height={48} src="/images/univs/inha.png" />,
    children: <p className="mt-6 typo-regular-2">지원 조건과 학교 정보를 확인하세요.</p>,
  },
} satisfies Meta<typeof MobileHeroDetailShell>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const WithStats: Story = {
  args: {
    stats: [
      {
        key: "seats",
        content: (
          <div>
            <dt>모집 인원</dt>
            <dd>3명</dd>
          </div>
        ),
      },
      {
        key: "semester",
        content: (
          <div>
            <dt>파견 기간</dt>
            <dd>1학기</dd>
          </div>
        ),
      },
    ],
  },
};
