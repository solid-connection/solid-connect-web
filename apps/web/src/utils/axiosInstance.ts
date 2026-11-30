import { createSessionClient } from "@solid-connect/auth/client";
import { postReissueToken } from "@/apis/Auth/server";
import queryClient from "@/lib/react-query/queryClient";

export { AuthenticationChangedError, AuthenticationRequiredError, convertToBearer } from "@solid-connect/auth/client";

export const { axiosInstance, publicAxiosInstance, getValidAccessToken, refreshAccessToken, initializeSession } =
  createSessionClient({
    postReissueToken: (restore) => postReissueToken(restore),
    clearQueries: () => queryClient.removeQueries({ predicate: (query) => !query.meta?.sessionIndependent }),
  });
