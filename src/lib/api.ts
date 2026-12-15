// REST client for the trust's own backend (Express + SQLite, see /server).
const env = import.meta.env as Record<string, string | undefined>;

export const API_URL = (env["VITE_API_URL"] || "http://localhost:5000/api").replace(/\/+$/, "");
export const UPLOADS_URL = `${API_URL.replace(/\/api$/, "")}/uploads`;
/** Placeholder the server swaps for the saved file name when a settings save carries a photo. */
export const UPLOAD_TOKEN = "__UPLOAD__.png";
/** Fired on window whenever the admin signs in or out. */
export const AUTH_EVENT = "shalom-auth-change";
const TOKEN_KEY = "shalom-admin-token";

/** Address of an uploaded photo; empty when there is no photo so callers show their fallback image. */
export function uploadUrl(path: string | null | undefined): string {
  return path ? `${UPLOADS_URL}/${encodeURIComponent(path)}` : "";
}

export function getToken(): string | null {
  try { return typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  try { if (token) window.localStorage.setItem(TOKEN_KEY, token); else window.localStorage.removeItem(TOKEN_KEY); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(AUTH_EVENT));
}

/** status 0 means the backend could not be reached at all. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); this.name = "ApiError"; }
}
export const apiMessage = (error: unknown, fallback = "Something went wrong. Please try again.") =>
  error instanceof ApiError ? error.message : fallback;

type Options = { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown; auth?: boolean; timeoutMs?: number; fetcher?: typeof fetch };

export async function request<T>(path: string, { method = "GET", body, auth = false, timeoutMs, fetcher = fetch }: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (auth) {
    const token = getToken();
    if (!token) throw new ApiError("Please sign in again.", 401);
    headers["Authorization"] = `Bearer ${token}`;
  }
  const init: RequestInit = { method, headers };
  if (body instanceof FormData) init.body = body; // the browser sets the multipart boundary
  else if (body !== undefined) { headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  // Reads give up quickly so pages fall back to their built-in content when the backend is off.
  const limit = timeoutMs ?? (method === "GET" ? 6000 : 0);
  if (limit > 0 && typeof AbortSignal !== "undefined" && "timeout" in AbortSignal) init.signal = AbortSignal.timeout(limit);

  let res: Response;
  try { res = await fetcher(`${API_URL}${path}`, init); }
  catch { throw new ApiError("Cannot reach the backend server. Make sure it is running.", 0); }
  if (res.status === 204) return undefined as T;
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && auth) setToken(null);
    const message = data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

/** Public pages: use built-in content instead of failing when the backend is not running. */
export async function orFallback<T>(load: () => Promise<T>, fallback: T): Promise<T> {
  try { return await load(); } catch { return fallback; }
}

export type Admin = { id: string; email: string };
export type Leader = { id: string; name: string; role: string; sort: number; created_at: string };
export type GalleryItem = { id: string; title: string; category: string; image_path: string; created_at: string };
export type InquiryRow = { id: string; name: string; phone: string; email: string | null; type: string; message: string; created_at: string };
export type VolunteerRow = { id: string; full_name: string; phone: string; email: string; city: string; interest: string; created_at: string };
type LeaderInput = Pick<Leader, "name" | "role" | "sort">;
type AuthResult = { token: string; admin: Admin };

export const api = {
  auth: {
    signup: (email: string, password: string) => request<AuthResult>("/auth/signup", { method: "POST", body: { email, password } }),
    login: (email: string, password: string) => request<AuthResult>("/auth/login", { method: "POST", body: { email, password } }),
    me: () => request<{ admin: Admin }>("/auth/me", { auth: true }).then((r) => r.admin),
  },
  leaders: {
    list: () => request<Leader[]>("/leaders"),
    create: (row: LeaderInput) => request<Leader>("/leaders", { method: "POST", body: row, auth: true }),
    update: (id: string, row: LeaderInput) => request<Leader>(`/leaders/${encodeURIComponent(id)}`, { method: "PUT", body: row, auth: true }),
    remove: (id: string) => request<void>(`/leaders/${encodeURIComponent(id)}`, { method: "DELETE", auth: true }),
  },
  gallery: {
    list: () => request<GalleryItem[]>("/gallery"),
    create: (form: FormData) => request<GalleryItem>("/gallery", { method: "POST", body: form, auth: true }),
    remove: (id: string) => request<void>(`/gallery/${encodeURIComponent(id)}`, { method: "DELETE", auth: true }),
  },
  inquiries: {
    list: () => request<InquiryRow[]>("/inquiries", { auth: true }),
    create: (row: Omit<InquiryRow, "id" | "created_at">) => request<{ id: string }>("/inquiries", { method: "POST", body: row }),
    remove: (id: string) => request<void>(`/inquiries/${encodeURIComponent(id)}`, { method: "DELETE", auth: true }),
  },
  volunteers: {
    list: () => request<VolunteerRow[]>("/volunteers", { auth: true }),
    create: (row: Omit<VolunteerRow, "id" | "created_at">) => request<{ id: string }>("/volunteers", { method: "POST", body: row }),
    remove: (id: string) => request<void>(`/volunteers/${encodeURIComponent(id)}`, { method: "DELETE", auth: true }),
  },
  settings: {
    /** Every setting as key → stored text (JSON documents are still strings here). */
    get: () => request<Record<string, string>>("/settings"),
    /** Saves one setting; `file` replaces UPLOAD_TOKEN inside value, `remove` deletes old uploads after the save. */
    put: (key: string, value: string, extra: { file?: File | null; remove?: string[] } = {}) => {
      const form = new FormData();
      form.set("key", key);
      form.set("value", value);
      if (extra.file) form.set("file", extra.file);
      if (extra.remove?.length) form.set("remove", JSON.stringify(extra.remove));
      return request<{ key: string; value: string; file: string | null }>("/settings", { method: "PUT", body: form, auth: true });
    },
  },
};
