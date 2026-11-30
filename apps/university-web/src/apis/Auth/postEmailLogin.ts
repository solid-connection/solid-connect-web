import { announceAccountChange } from "@solid-connect/auth/store";
import { useMutation } from "@tanstack/react-query";

import type { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { showIconToast } from "@/lib/toast/showIconToast";
import useAuthStore from "@/lib/zustand/useAuthStore";
import { authApi, type EmailLoginRequest, type EmailLoginResponse } from "./api";

/**
 * @description 이메일 로그인을 위한 useMutation 커스텀 훅
 */
const usePostEmailAuth = () => {
  const { setAccessToken } = useAuthStore();
  const router = useRouter();

  return useMutation<EmailLoginResponse, AxiosError, EmailLoginRequest>({
    mutationFn: (data) => authApi.postEmailLogin(data),
    onSuccess: (data) => {
      const { accessToken } = data;

      setAccessToken(accessToken);
      announceAccountChange();

      showIconToast("logo", "로그인에 성공했습니다.");

      // 토큰 저장 후 리다이렉트하여 타이밍 이슈 방지
      setTimeout(() => {
        router.push("/");
      }, 100);
    },
  });
};

export default usePostEmailAuth;
