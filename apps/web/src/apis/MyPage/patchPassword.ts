import { AuthenticationChangedError } from "@solid-connect/auth/client";
import { announceAccountChange } from "@solid-connect/auth/store";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { authApi } from "@/apis/Auth/api";
import { setPendingToast } from "@/lib/toast/pendingToast";
import { showIconToast } from "@/lib/toast/showIconToast";
import useAuthStore from "@/lib/zustand/useAuthStore";
import { QueryKeys } from "../queryKeys";
import { myPageApi, type PasswordPatchRequest } from "./api";

const usePatchMyPassword = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { clearAccessToken } = useAuthStore();

  return useMutation<void, AxiosError<{ message: string }>, PasswordPatchRequest>({
    mutationKey: [QueryKeys.MyPage.password, "patch"],
    mutationFn: (data) => myPageApi.patchPassword(data),
    onSuccess: async () => {
      try {
        await authApi.postSignOut();
      } catch (error) {
        if (error instanceof AuthenticationChangedError) return;
        if (useAuthStore.getState().isAuthenticated) {
          showIconToast("logo", "비밀번호를 변경했어요. 마이페이지에서 로그아웃을 다시 시도해주세요.");
          router.replace("/my");
          return;
        }
      }
      clearAccessToken();
      announceAccountChange();
      queryClient.clear();
      setPendingToast("logo", "비밀번호를 변경했어요. 새 비밀번호로 로그인해주세요.");
      window.location.replace("/login?reauth=1");
    },
  });
};

export default usePatchMyPassword;
