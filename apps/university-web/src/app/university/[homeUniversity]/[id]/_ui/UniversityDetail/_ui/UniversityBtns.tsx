"use client";

import { buildExpiredSessionLoginPath } from "@solid-connect/auth/routes";
import { useState } from "react";
import { useDeleteWish, useGetWishList, usePostAddWish } from "@/apis/universities";
import { showIconToast } from "@/lib/toast/showIconToast";
import useAuthStore from "@/lib/zustand/useAuthStore";
import { IconShare, IconShareFilled } from "@/public/svgs";
import { initializeSession } from "@/utils/axiosInstance";

const likeIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" width="19" height="16" viewBox="0 0 19 16" fill="none">
    <path
      d="M13.3562 0C11.7398 0 10.3052 0.634385 9.33325 1.72476C8.3613 0.634385 6.9267 0 5.31026 0C3.9024 0.00169364 2.55268 0.558508 1.55717 1.54831C0.561652 2.53811 0.0016233 3.88008 -8.01086e-05 5.27987C-8.01086e-05 11.0669 8.51337 15.6908 8.87544 15.8852C9.01614 15.9606 9.17345 16 9.33325 16C9.49306 16 9.65037 15.9606 9.79107 15.8852C10.1531 15.6908 18.6666 11.0669 18.6666 5.27987C18.6649 3.88008 18.1049 2.53811 17.1093 1.54831C16.1138 0.558508 14.7641 0.00169364 13.3562 0ZM12.9145 11.3885C11.7939 12.334 10.596 13.1849 9.33325 13.9325C8.07048 13.1849 6.87258 12.334 5.75199 11.3885C4.00843 9.90136 1.93095 7.63342 1.93095 5.27987C1.93095 4.38877 2.28699 3.53416 2.92073 2.90405C3.55447 2.27394 4.41402 1.91995 5.31026 1.91995C6.74245 1.91995 7.9413 2.67194 8.43935 3.88311C8.51184 4.05967 8.63557 4.21076 8.79478 4.31712C8.95399 4.42348 9.14145 4.48028 9.33325 4.48028C9.52506 4.48028 9.71252 4.42348 9.87173 4.31712C10.0309 4.21076 10.1547 4.05967 10.2272 3.88311C10.7252 2.67194 11.9241 1.91995 13.3562 1.91995C14.2525 1.91995 15.112 2.27394 15.7458 2.90405C16.3795 3.53416 16.7356 4.38877 16.7356 5.27987C16.7356 7.63342 14.6581 9.90136 12.9145 11.3885Z"
      fill="currentColor"
    />
  </svg>
);

// 채워진 하트
const likeIconFilled = (
  <svg xmlns="http://www.w3.org/2000/svg" width="19" height="16" viewBox="0 0 19 16" fill="none">
    <path
      d="M13.3562 0C11.7398 0 10.3052 0.634385 9.33325 1.72476C8.3613 0.634385 6.9267 0 5.31026 0C3.9024 0.00169364 2.55268 0.558508 1.55717 1.54831C0.561652 2.53811 0.0016233 3.88008 -8.01086e-05 5.27987C-8.01086e-05 11.0669 8.51337 15.6908 8.87544 15.8852C9.01614 15.9606 9.17345 16 9.33325 16C9.49306 16 9.65037 15.9606 9.79107 15.8852C10.1531 15.6908 18.6666 11.0669 18.6666 5.27987C18.6649 3.88008 18.1049 2.53811 17.1093 1.54831C16.1138 0.558508 14.7641 0.00169364 13.3562 0Z"
      fill="currentColor"
    />
  </svg>
);

interface UniversityBtnsProps {
  universityId: number;
}
const UniversityBtns = ({ universityId }: UniversityBtnsProps) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const sessionBusy = useAuthStore((state) => !state.isInitialized || state.isLoading);
  const [isShareActive, setIsShareActive] = useState(false);
  const favorites = useGetWishList(isAuthenticated);
  const addWish = usePostAddWish();
  const deleteWish = useDeleteWish();
  const isLiked = isAuthenticated && !!favorites.data?.some((university) => university.id === universityId);

  function goToLogin() {
    const { pathname, search, hash } = window.location;
    const loginPath = buildExpiredSessionLoginPath(pathname + search + hash);
    window.location.assign(loginPath);
  }

  async function toggleFavorite() {
    if (useAuthStore.getState().isLoading) return;
    if (useAuthStore.getState().refreshStatus === "retryable") {
      await initializeSession();
      if (useAuthStore.getState().refreshStatus === "retryable") {
        showIconToast("logo", "로그인 상태를 확인하지 못했어요. 다시 시도해주세요.");
        return;
      }
    }
    if (!useAuthStore.getState().isAuthenticated) {
      goToLogin();
      return;
    }
    const latest = favorites.isError || !favorites.data ? await favorites.refetch() : favorites;
    if (!useAuthStore.getState().isAuthenticated) {
      goToLogin();
      return;
    }
    if (latest.isError || !latest.data) return;
    const removing = latest.data.some((university) => university.id === universityId);
    const mutation = removing ? deleteWish : addWish;
    mutation.mutate(universityId, {
      onSuccess: () => showIconToast("univ", removing ? "관심학교가 해제되었습니다" : "관심학교에 추가되었습니다"),
      onError: () => {
        if (!useAuthStore.getState().isAuthenticated) goToLogin();
      },
    });
  }

  const handleCopy = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        showIconToast("link", "URL이 복사되었습니다");
        setIsShareActive(true);
        setTimeout(() => setIsShareActive(false), 600);
      })
      .catch(() => {
        showIconToast("logo", "URL 복사에 실패했습니다.");
      });
  };
  return (
    <>
      <button
        type="button"
        aria-label="관심학교"
        aria-pressed={isLiked}
        disabled={sessionBusy || favorites.isFetching || addWish.isPending || deleteWish.isPending}
        onClick={toggleFavorite}
        className="rounded-full border border-white/80 bg-magic-university-action-glass p-3 text-magic-university-action drop-shadow-magic-university-action backdrop-blur-[2px] transition-transform duration-200 ease-in-out hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50 active:scale-95"
      >
        {isLiked ? likeIconFilled : likeIcon}
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="relative h-10 w-10 rounded-full transition-transform duration-200 ease-in-out hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50 active:scale-95"
      >
        <IconShare
          width={40}
          height={40}
          className={`absolute inset-0 transition-opacity duration-300 ease-in-out ${isShareActive ? "opacity-0" : "opacity-100"}`}
        />
        <IconShareFilled
          width={40}
          height={40}
          className={`absolute inset-0 transition-opacity duration-300 ease-in-out ${isShareActive ? "opacity-100" : "opacity-0"}`}
        />
      </button>
    </>
  );
};

export default UniversityBtns;
