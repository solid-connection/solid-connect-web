import { getLoginDestination, getPageAccess } from "@solid-connect/auth/routes";
import { handleSession, hasRefreshCookie } from "@solid-connect/auth/server";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it.each([
  ["api.solid-connection.com", "prodRefreshToken"],
  ["api.stage.solid-connection.com", "stageRefreshToken"],
  ["localhost", "refreshToken"],
])("selects the user session cookie for %s", (host, name) => {
  vi.stubEnv("NEXT_PUBLIC_API_SERVER_URL", "https://" + host);
  const req = (cookie: string) => new Request("https://web.example.test/my", { headers: { cookie } });
  expect(hasRefreshCookie(req("adminProdRefreshToken=value"))).toBe(false);
  expect(hasRefreshCookie(req(name + "="))).toBe(false);
  expect(hasRefreshCookie(req(name + "=session"))).toBe(true);
});

it("keeps the shared cookie on the service domain and scopes preview cookies to the preview host", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_SERVER_URL", "https://api.solid-connection.com");
  const cookie = "prodRefreshToken=fixture; Path=/; Domain=.solid-connection.com; HttpOnly; Secure; SameSite=Strict";
  const upstream = vi.fn(
    async () =>
      new Response(JSON.stringify({ accessToken: "access" }), {
        headers: { "Set-Cookie": cookie, "Content-Type": "application/json" },
      }),
  );
  vi.stubGlobal("fetch", upstream);
  for (const host of ["www.solid-connection.com", "preview.example.test"]) {
    const req = new Request("https://" + host + "/api/session/email/sign-in", { method: "POST" });
    const response = await handleSession(req, { params: Promise.resolve({ action: ["email", "sign-in"] }) });
    const result = response.headers.get("set-cookie");
    expect(result).toContain("HttpOnly");
    expect(result).toContain("SameSite=Strict");
    expect(result?.includes("Domain=")).toBe(host === "www.solid-connection.com");
    expect(response.headers.get("cache-control")).toContain("no-store");
  }
});

it("restores an anonymous page without calling the identity API", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_SERVER_URL", "https://api.solid-connection.com");
  const upstream = vi.fn();
  vi.stubGlobal("fetch", upstream);
  const response = await handleSession(
    new Request("https://www.solid-connection.com/api/session/restore", { method: "POST" }),
    { params: Promise.resolve({ action: ["restore"] }) },
  );
  expect(await response.json()).toEqual({ authenticated: false });
  expect(upstream).not.toHaveBeenCalled();
});

it("accepts only application pages as login return destinations", () => {
  expect(getLoginDestination("/mentor/chat/1?mode=new#latest")).toBe("/mentor/chat/1?mode=new#latest");
  for (const value of [
    "/login",
    "/login/kakao/callback",
    "/sign-up",
    "//other.example",
    "https://other.example/",
    "/api/session/restore",
  ]) {
    expect(getLoginDestination(value)).toBe("/");
  }
  expect(getPageAccess("/university/application")).toBe("public");
  expect(getPageAccess("/university/inha/3")).toBe("public");
  expect(getPageAccess("/login/apple/callback")).toBe("public");
  expect(getPageAccess("/community/FREE/3/modify")).toBe("protected");
});
