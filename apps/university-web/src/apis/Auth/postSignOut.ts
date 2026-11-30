import { announceAccountChange } from "@solid-connect/auth/store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import useAuthStore from "@/lib/zustand/useAuthStore";
import { authApi, type SignOutResponse } from "./api";

/**
 * @description 로그아웃을 위한 useMutation 커스텀 훅
 */
const usePostLogout = () => {
  const { clearAccessToken } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation<SignOutResponse, AxiosError, void>({
    mutationFn: () => authApi.postSignOut(),
    onSuccess: () => {
      clearAccessToken();
      announceAccountChange();
      queryClient.clear();
      // 로그아웃 후 홈으로 리다이렉트
      window.location.href = "/";
    },
  });
};

export default usePostLogout;
