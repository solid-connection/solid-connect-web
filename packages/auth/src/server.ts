// The identity API selects a different cookie for each Spring profile.
export function getRefreshCookieName(api: URL) {
  if (api.hostname === "api.stage.solid-connection.com") return "stageRefreshToken";
  if (api.hostname === "api.solid-connection.com") return "prodRefreshToken";
  return "refreshToken";
}

function getRefreshCookie(request: Request, api: URL) {
  const prefix = getRefreshCookieName(api) + "=";
  return request.headers
    .get("cookie")
    ?.split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(prefix) && value.length > prefix.length);
}

const methods = new Map([
  ["email/sign-in", "POST"],
  ["email/sign-up", "POST"],
  ["apple", "POST"],
  ["kakao", "POST"],
  ["restore", "POST"],
  ["sign-up", "POST"],
  ["sign-out", "POST"],
  ["reissue", "POST"],
  ["quit", "DELETE"],
]);
const privateHeaders = { "Cache-Control": "private, no-store" };

function authApi() {
  const origin = process.env.NEXT_PUBLIC_API_SERVER_URL;
  if (!origin) throw new Error("NEXT_PUBLIC_API_SERVER_URL is required");
  return new URL(origin);
}

export function hasRefreshCookie(request: Request) {
  return Boolean(getRefreshCookie(request, authApi()));
}

export async function checkGuestPageSession(request: Request): Promise<boolean> {
  const api = authApi();
  const cookie = getRefreshCookie(request, api);
  if (!cookie) return false;
  try {
    // The server checks revocation and issues an access token without rotating the refresh cookie.
    const response = await fetch(new URL("/auth/reissue", api), {
      method: "POST",
      headers: { cookie },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return false;
    const result = await response.json();
    return typeof result.accessToken === "string" && result.accessToken.length > 0;
  } catch {
    return false;
  }
}

function clientCookie(value: string, hostname: string) {
  return value
    .split(";")
    .filter((attribute) => {
      const domain = /^\s*domain=(.+)/i.exec(attribute)?.[1].trim().toLowerCase().replace(/^\./, "");
      return !domain || hostname === domain || hostname.endsWith("." + domain);
    })
    .join(";");
}

// Only credential endpoints pass through here. Other API traffic keeps its existing direct connection.
export async function handleSession(request: Request, context: { params: Promise<{ action: string[] }> }) {
  const action = (await context.params).action.join("/");
  if (methods.get(action) !== request.method) return new Response(null, { status: 404, headers: privateHeaders });
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  const host = request.headers.get("host") ?? url.host;
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin && origin !== url.origin && origin !== url.protocol + "//" + host)
  ) {
    return new Response(null, { status: 403, headers: privateHeaders });
  }

  const api = authApi();
  const cookie = getRefreshCookie(request, api);
  if (action === "restore" && !cookie) return Response.json({ authenticated: false }, { headers: privateHeaders });
  if (action === "reissue" && !cookie) return new Response(null, { status: 401, headers: privateHeaders });
  const headers = new Headers({ "Content-Type": "application/json" });
  if (cookie) headers.set("cookie", cookie);
  const authorization = request.headers.get("authorization");
  if (authorization && (action === "sign-out" || action === "quit")) headers.set("authorization", authorization);

  try {
    const upstreamAction = action === "restore" ? "reissue" : action;
    const response = await fetch(new URL("/auth/" + upstreamAction, api), {
      method: request.method,
      headers,
      body: (await request.text()) || undefined,
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const resultHeaders = new Headers(privateHeaders);
    const contentType = response.headers.get("content-type");
    if (contentType) resultHeaders.set("content-type", contentType);
    for (const value of response.headers.getSetCookie()) {
      if (value.startsWith(getRefreshCookieName(api) + "=")) {
        resultHeaders.append("set-cookie", clientCookie(value, url.hostname));
      }
    }
    // The bodyless reissue endpoint also returns 400 when the refresh cookie is missing.
    const status = upstreamAction === "reissue" && response.status === 400 ? 401 : response.status;
    return new Response(response.body, { status, headers: resultHeaders });
  } catch {
    return new Response(null, { status: 503, headers: privateHeaders });
  }
}
