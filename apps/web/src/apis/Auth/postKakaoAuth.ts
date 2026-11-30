import { announceAccountChange } from "@solid-connect/auth/store";
import { useMutation } from "@tanstack/react-query";

import type { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { setPendingToast } from "@/lib/toast/pendingToast";
import useAuthStore from "@/lib/zustand/useAuthStore";
import { buildLoginPathWithRedirect, buildSignUpPath, getLoginDestination } from "@/utils/authRedirect";
import { type AuthRedirectOptions, authApi, type KakaoAuthRequest, type KakaoAuthResponse } from "./api";

/**
 * @description 카카오 로그인을 위한 useMutation 커스텀 훅
 */
const usePostKakaoAuth = ({ redirectPath }: AuthRedirectOptions = {}) => {
  const { setAccessToken } = useAuthStore();
  const router = useRouter();

  return useMutation<KakaoAuthResponse, AxiosError, KakaoAuthRequest>({
    mutationFn: (data) => authApi.postKakaoAuth(data),
    onSuccess: (data) => {
      if (data.isRegistered) {
        setAccessToken(data.accessToken);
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

export default usePostKakaoAuth;
