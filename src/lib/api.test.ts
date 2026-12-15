import { afterEach, describe, expect, it } from "vitest";
import { API_URL, ApiError, orFallback, request, setToken, uploadUrl, UPLOADS_URL } from "./api";

const capture = (status = 200, body: unknown = {}) => {
  const seen: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => { seen.push({ url, init }); return new Response(JSON.stringify(body), { status }); }) as unknown as typeof fetch;
  return { seen, fetcher };
};
afterEach(() => setToken(null));

describe("local backend client", () => {
  it("talks to the local server by default and loads uploads from its uploads folder", () => {
    expect(API_URL).toBe("http://localhost:5000/api");
    expect(UPLOADS_URL).toBe("http://localhost:5000/uploads");
    expect(uploadUrl("a b.png")).toBe("http://localhost:5000/uploads/a%20b.png");
    expect(uploadUrl(null)).toBe("");
  });
  it("sends the saved admin token on admin requests only", async () => {
    setToken("jwt-abc");
    const { seen, fetcher } = capture();
    await request("/leaders", { fetcher });
    await request("/inquiries", { auth: true, fetcher });
    expect((seen[0]!.init.headers as Record<string, string>)["Authorization"]).toBeUndefined();
    expect((seen[1]!.init.headers as Record<string, string>)["Authorization"]).toBe("Bearer jwt-abc");
  });
  it("refuses admin requests without a token and signs out when the server rejects it", async () => {
    const { seen, fetcher } = capture(401, { error: "Please sign in again." });
    await expect(request("/inquiries", { auth: true, fetcher })).rejects.toMatchObject({ status: 401 });
    expect(seen).toHaveLength(0);
    setToken("expired");
    await expect(request("/inquiries", { auth: true, fetcher })).rejects.toThrow("Please sign in again.");
    expect(window.localStorage.getItem("shalom-admin-token")).toBeNull();
  });
  it("reports an unreachable backend and lets public pages fall back to built-in content", async () => {
    const down = (async () => { throw new TypeError("Failed to fetch"); }) as unknown as typeof fetch;
    const error = await request("/leaders", { fetcher: down }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(0);
    expect(await orFallback(() => request<string[]>("/leaders", { fetcher: down }), ["default"])).toEqual(["default"]);
  });
});
