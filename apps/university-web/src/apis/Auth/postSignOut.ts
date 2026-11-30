import { finishSignOut } from "@solid-connect/auth/store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";

import { authApi, type SignOutResponse } from "./api";

/**
 * @description 로그아웃을 위한 useMutation 커스텀 훅
 */
const usePostLogout = () => {
  const queryClient = useQueryClient();

  return useMutation<SignOutResponse, AxiosError, void>({
    mutationFn: () => authApi.postSignOut(),
    onSuccess: () => finishSignOut("/", () => queryClient.clear()),
  });
};

export default usePostLogout;
