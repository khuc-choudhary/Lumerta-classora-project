const KEY = "lumetra.token";
export const getToken = () => localStorage.getItem(KEY);
export const setToken = (t: string | null) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY));

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** POST JSON, get binary (audio) back. */
export async function apiBlob(path: string, body: unknown): Promise<Blob> {
  const t = getToken();
  const res = await fetch(`/api${path}`, { method: "POST", headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: JSON.stringify(body) });
  if (!res.ok) throw new ApiError(res.status, `Speech request failed (${res.status})`);
  return res.blob();
}

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  if (opts.body) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(`/api${path}`, { method: opts.method ?? (opts.body || opts.form ? "POST" : "GET"), headers, body: opts.form ?? (opts.body ? JSON.stringify(opts.body) : undefined) });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Please check your internet and try again.");
  }
  if (res.status === 401 && t) { setToken(null); window.dispatchEvent(new Event("lumetra:logout")); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data.detail;
    throw new ApiError(res.status, typeof d === "string" ? d : Array.isArray(d) ? d.map((x: any) => x.msg).join("; ") : `Request failed (${res.status})`);
  }
  return data as T;
}

/** Render's free server sleeps when idle and answers 502/503/504 (or nothing) for ~1 minute while it wakes.
 *  Retry such failures for up to ~2 minutes; onWait lets the UI show a friendly note meanwhile. */
const WAKE_CODES = new Set([0, 502, 503, 504]);
export async function withWake<T>(fn: () => Promise<T>, onWait?: (waiting: boolean) => void, maxMs = 120_000): Promise<T> {
  const start = Date.now();
  for (let attempt = 0; ; attempt++) {
    try { const r = await fn(); onWait?.(false); return r; }
    catch (e: any) {
      const wakeable = e instanceof ApiError && WAKE_CODES.has(e.status);
      if (!wakeable || Date.now() - start > maxMs) { onWait?.(false); throw e; }
      onWait?.(true);
      await new Promise((r) => setTimeout(r, Math.min(3000 + attempt * 1000, 8000)));
    }
  }
}
