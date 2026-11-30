import { Button } from "@solid-connect/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@solid-connect/ui/card";
import { Input } from "@solid-connect/ui/input";
import { Label } from "@solid-connect/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@solid-connect/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@solid-connect/ui/tabs";
import { Textarea } from "@solid-connect/ui/textarea";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Design System/Admin" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Form: Story = {
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>학교 정보</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Label htmlFor="school-name">학교명</Label>
        <Input id="school-name" />
        <Label htmlFor="school-notes">비고</Label>
        <Textarea id="school-notes" />
        <Button type="button" disabled>
          저장
        </Button>
      </CardContent>
    </Card>
  ),
};
export const TabbedTable: Story = {
  render: () => (
    <Tabs defaultValue="active">
      <TabsList aria-label="모집 상태">
        <TabsTrigger value="active">모집 중</TabsTrigger>
        <TabsTrigger value="closed">모집 종료</TabsTrigger>
      </TabsList>
      <TabsContent value="active">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>학교명</TableHead>
              <TableHead>모집 인원</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>인하대학교</TableCell>
              <TableCell>3명</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TabsContent>
      <TabsContent value="closed">종료된 모집이 없습니다.</TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "모집 종료" }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("종료된 모집이 없습니다.");
  },
};
