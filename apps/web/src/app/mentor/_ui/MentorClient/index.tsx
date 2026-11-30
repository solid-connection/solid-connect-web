"use client";

import { useGetMyInfo } from "@/apis/MyPage";
import useAuthStore from "@/lib/zustand/useAuthStore";
import { UserRole } from "@/types/mentor";
import useIsDesktopViewport from "@/utils/useIsDesktopViewport";
import MentorPageSkeleton from "../MentorPageSkeleton";
import { MenteeDesktopPage, MenteeMobilePage } from "./_ui/MenteePage";
import { MentorDesktopPage, MentorMobilePage } from "./_ui/MentorPage";

const MentorClient = () => {
  const clientRole = useAuthStore((state) => state.clientRole);
  const isDesktop = useIsDesktopViewport();
  const { data: myInfo, isLoading, isFetching, isError, refetch } = useGetMyInfo();
  const role = myInfo?.role;
  const isAuthResolving = isLoading || (isFetching && !role);

  if (isAuthResolving || isDesktop === null) {
    return <MentorPageSkeleton />;
  }

  if (isError || !role) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-k-700 typo-medium-2">멘토 페이지 정보를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-full bg-primary px-4 py-2 text-white typo-medium-2"
        >
          다시 시도
        </button>
      </div>
    );
  }

  const shouldRenderMentorPage = role === UserRole.ADMIN ? clientRole !== UserRole.MENTEE : role === UserRole.MENTOR;

  if (shouldRenderMentorPage) {
    return isDesktop ? <MentorDesktopPage /> : <MentorMobilePage />;
  }

  return isDesktop ? <MenteeDesktopPage /> : <MenteeMobilePage />;
};

export default MentorClient;
