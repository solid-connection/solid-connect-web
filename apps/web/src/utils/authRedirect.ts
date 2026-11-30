import { AUTH_REDIRECT_PARAM, getReturnPath } from "@solid-connect/auth/routes";

export {
  AUTH_REDIRECT_PARAM,
  buildLoginPathWithRedirect,
  getLoginDestination,
  getReturnPath,
} from "@solid-connect/auth/routes";

export const buildSignUpEmailPathWithRedirect = (redirectPath: string | null | undefined): string => {
  const safeRedirectPath = getReturnPath(redirectPath);

  if (!safeRedirectPath) {
    return "/sign-up/email";
  }

  return `/sign-up/email?${AUTH_REDIRECT_PARAM}=${encodeURIComponent(safeRedirectPath)}`;
};

export const buildSignUpPath = ({
  signUpToken,
  redirectPath,
}: {
  signUpToken: string;
  redirectPath?: string | null;
}): string => {
  const params = new URLSearchParams({ token: signUpToken });
  const safeRedirectPath = getReturnPath(redirectPath);

  if (safeRedirectPath) {
    params.set(AUTH_REDIRECT_PARAM, safeRedirectPath);
  }

  return `/sign-up?${params.toString()}`;
};
