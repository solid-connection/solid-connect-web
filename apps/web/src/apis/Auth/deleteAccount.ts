import { announceAccountChange } from "@solid-connect/auth/store";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { AxiosError } from "axios";

import useAuthStore from "@/lib/zustand/useAuthStore";
import { type AccountResponse, authApi } from "./api";

/**
 * @description 회원탈퇴를 위한 useMutation 커스텀 훅
 */
const useDeleteUserAccount = () => {
  const { clearAccessToken } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation<AccountResponse, AxiosError, void>({
    mutationFn: () => authApi.deleteAccount(),
    onSuccess: () => {
      clearAccessToken();
      announceAccountChange();
      queryClient.clear();
      window.location.replace("/");
    },
  });
};

export default useDeleteUserAccount;
