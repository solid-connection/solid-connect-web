"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { usePostAppleAuth } from "@/apis/Auth";
import CloudSpinnerPage from "@/components/ui/CloudSpinnerPage";
import { AUTH_REDIRECT_PARAM, buildLoginPathWithRedirect, getReturnPath } from "@/utils/authRedirect";

const attemptedAppleAuthCodes = new Set<string>();

const AppleLoginCallbackPage = () => {
  const searchParams = useSearchParams();
  const redirectPath = getReturnPath(searchParams?.get(AUTH_REDIRECT_PARAM)) ?? undefined;
  const { mutate: postAppleAuth } = usePostAppleAuth({ redirectPath });

  useEffect(() => {
    const code = searchParams?.get("code");

    if (!code) {
      window.location.replace(buildLoginPathWithRedirect(redirectPath));
      return;
    }
    if (attemptedAppleAuthCodes.has(code)) return;

    attemptedAppleAuthCodes.add(code);
    postAppleAuth({ code });
  }, [searchParams, postAppleAuth, redirectPath]);

  return <CloudSpinnerPage />;
};

export default AppleLoginCallbackPage;
