"use client";

import {
  buildExpiredSessionLoginPath,
  getLoginDestination,
  getPageAccess,
  requiresFreshLogin,
} from "@solid-connect/auth/routes";
import { watchAccountChanges } from "@solid-connect/auth/store";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import CloudSpinnerPage from "@/components/ui/CloudSpinnerPage";
import { setPendingToast } from "@/lib/toast/pendingToast";
import useAuthStore from "@/lib/zustand/useAuthStore";
import { initializeSession } from "@/utils/axiosInstance";

export default function SessionBoundary({ children }: { children: ReactNode }) {
  const access = getPageAccess(usePathname() ?? "/");
  const initialized = useAuthStore((state) => state.isInitialized);
  const authenticated = useAuthStore((state) => state.isAuthenticated);
  const status = useAuthStore((state) => state.refreshStatus);

  useEffect(watchAccountChanges, []);
  useEffect(function restoreSession() {
    if (window.location.pathname === "/login" && requiresFreshLogin(new URLSearchParams(window.location.search))) {
      const auth = useAuthStore.getState();
      auth.setRefreshStatus("failed");
      auth.setInitialized(true);
      return;
    }
    void initializeSession();
  }, []);

  useEffect(
    function redirectForSession() {
      if (!initialized) return;
      const { pathname, search, hash } = window.location;
      if (access === "protected" && !authenticated && status === "failed") {
        setPendingToast("logo", "세션이 만료되었습니다. 다시 로그인해주세요.");
        window.location.replace(buildExpiredSessionLoginPath(pathname + search + hash));
      } else if (access === "guest" && authenticated) {
        window.location.replace(getLoginDestination(new URLSearchParams(search).get("redirect")));
      }
    },
    [access, initialized, authenticated, status],
  );

  if (access === "public") return children;
  if (access === "protected" && authenticated) return children;
  if (access === "guest" && initialized && !authenticated && status === "failed") return children;
  if (status === "retryable")
    return (
      <div className="flex flex-col items-center gap-4 px-5 py-16">
        <p role="alert">로그인 정보를 확인하지 못했어요. 다시 시도해주세요.</p>
        <button
          className="rounded-lg bg-primary px-6 py-3 text-white"
          type="button"
          onClick={() => void initializeSession()}
        >
          다시 확인
        </button>
      </div>
    );
  return <CloudSpinnerPage />;
}
