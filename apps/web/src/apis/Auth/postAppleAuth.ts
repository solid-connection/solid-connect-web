import { announceAccountChange } from "@solid-connect/auth/store";
import { useMutation } from "@tanstack/react-query";

import type { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { setPendingToast } from "@/lib/toast/pendingToast";
import useAuthStore from "@/lib/zustand/useAuthStore";
import { buildLoginPathWithRedirect, buildSignUpPath, getLoginDestination } from "@/utils/authRedirect";
import { type AppleAuthRequest, type AppleAuthResponse, type AuthRedirectOptions, authApi } from "./api";

/**
 * @description 애플 로그인을 위한 useMutation 커스텀 훅
 */
const usePostAppleAuth = ({ redirectPath }: AuthRedirectOptions = {}) => {
  const router = useRouter();

  return useMutation<AppleAuthResponse, AxiosError, AppleAuthRequest>({
    mutationFn: (data) => authApi.postAppleAuth(data),
    onSuccess: (data) => {
      if (data.isRegistered) {
        useAuthStore.getState().setAccessToken(data.accessToken);
        announceAccountChange();

        setPendingToast("logo", "로그인에 성공했습니다.");

        window.location.replace(getLoginDestination(redirectPath));
      } else {
        // 새로운 회원일 시 - 회원가입 페이지로 이동
        router.push(buildSignUpPath({ signUpToken: data.signUpToken, redirectPath }));
      }
    },
    onError: () => {
      router.replace(buildLoginPathWithRedirect(redirectPath));
    },
  });
};

export default usePostAppleAuth;
