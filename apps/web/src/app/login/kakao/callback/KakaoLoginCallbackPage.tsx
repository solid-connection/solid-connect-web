"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { usePostKakaoAuth } from "@/apis/Auth";
import CloudSpinnerPage from "@/components/ui/CloudSpinnerPage";
import { AUTH_REDIRECT_PARAM, buildLoginPathWithRedirect, getReturnPath } from "@/utils/authRedirect";

const attemptedKakaoAuthCodes = new Set<string>();

const KakaoLoginCallbackPage = () => {
  const searchParams = useSearchParams();
  const redirectPath = getReturnPath(searchParams?.get("state") ?? searchParams?.get(AUTH_REDIRECT_PARAM)) ?? undefined;
  const { mutate: postKakaoAuth } = usePostKakaoAuth({ redirectPath });
  const code = searchParams?.get("code");

  useEffect(() => {
    if (!code) {
      window.location.replace(buildLoginPathWithRedirect(redirectPath));
      return;
    }

    // Strict Mode remount/useEffect 재실행 시 동일 인가코드 중복 호출 방지
    if (attemptedKakaoAuthCodes.has(code)) {
      return;
    }

    attemptedKakaoAuthCodes.add(code);
    postKakaoAuth({ code });
  }, [code, postKakaoAuth, redirectPath]);

  return <CloudSpinnerPage />;
};

export default KakaoLoginCallbackPage;
