export const AUTH_REDIRECT_PARAM = "redirect";

export function getPageAccess(pathname: string): "public" | "guest" | "protected" {
  const path = pathname.replace(/\/+$/, "");
  if (path === "/login" || path === "/sign-up" || path === "/sign-up/email") return "guest";
  if (
    /^\/(?:my|mentor)(?:\/|$)/.test(path) ||
    /^\/community\/[^/]+\/[^/]+(?:\/modify)?$/.test(path) ||
    /^\/university\/application\/.+/.test(path) ||
    path === "/university/score" ||
    path.startsWith("/university/score/submit/")
  )
    return "protected";
  return "public";
}

export function getReturnPath(value: string | null | undefined): string | null {
  if (!value?.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  try {
    const url = new URL(value, "https://solid-connection.com");
    const isPage = url.pathname === "/" || /^\/(?:my|mentor|community|university|terms)(?:\/|$)/.test(url.pathname);
    if (!isPage || url.origin !== "https://solid-connection.com") return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

export const getLoginDestination = (value: string | null | undefined) => getReturnPath(value) ?? "/";

export function buildLoginPathWithRedirect(value?: string | null) {
  const path = getReturnPath(value);
  return path ? `/login?${AUTH_REDIRECT_PARAM}=${encodeURIComponent(path)}` : "/login";
}

export const requiresFreshLogin = (search: URLSearchParams) => search.get("reauth") === "1";

export function buildExpiredSessionLoginPath(value: string) {
  const params = new URLSearchParams({ reauth: "1" });
  const path = getReturnPath(value);
  if (path) params.set(AUTH_REDIRECT_PARAM, path);
  return "/login?" + params;
}
