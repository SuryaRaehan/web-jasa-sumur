export interface Env {
  DB: D1Database;
  TURNSTILE_SECRET_KEY: string;
  DATA_KEY_B64: string;
  ALLOWED_ORIGIN?: string;
  ADMIN_NOTIFY_WEBHOOK?: string;
}

export const LIMITS = {
  nameMin: 2,
  nameMax: 60,
  messageMin: 5,
  messageMax: 800,
  areaMax: 40,
  serviceMax: 60,
  phoneMax: 30,
} as const;

export const ALLOWED_AREAS = new Set([
  "Kota Yogyakarta", "Sleman", "Bantul", "Kulon Progo", "Gunungkidul",
  "Surakarta (Solo)", "Klaten",
]);

export const ALLOWED_SERVICES = new Set([
  "Sumur Bor",
  "Servis / Ganti Pompa",
  "Servis Pompa",
  "Perawatan & Pencucian Sumur",
  "Perawatan Sumur",
  "Instalasi Pipa & Toren",
  "Instalasi Pipa",
]);

export function json(data: unknown, status = 200, extra: HeadersInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extra,
    },
  });
}

export function badRequest(message: string, status = 400) {
  return json({ ok: false, error: message }, status);
}

export function getClientIp(request: Request): string {
  return request.headers.get("CF-Connecting-IP") || "0.0.0.0";
}

export function isAllowedOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  let originHost = "";
  try {
    const o = new URL(origin);
    if (o.protocol !== "https:" && o.protocol !== "http:") return false;
    originHost = o.host;
  } catch {
    return false;
  }
  const allowed = (env.ALLOWED_ORIGIN || "").trim();
  if (allowed) {
    try {
      const a = new URL(allowed);
      return originHost === a.host;
    } catch {
      return false;
    }
  }
  try {
    return originHost === new URL(request.url).host;
  } catch {
    return false;
  }
}

export function assertJsonPost(request: Request, env: Env): Response | null {
  if (request.method !== "POST") return badRequest("Method not allowed", 405);
  if (!isAllowedOrigin(request, env)) return badRequest("Forbidden origin", 403);
  const ct = (request.headers.get("content-type") || "").toLowerCase();
  if (!ct.includes("application/json")) return badRequest("Content-Type harus application/json", 415);
  const secFetchSite = request.headers.get("Sec-Fetch-Site");
  if (secFetchSite && !["same-origin", "same-site", "none"].includes(secFetchSite)) {
    return badRequest("Forbidden", 403);
  }
  return null;
}

export function cleanText(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  return s.length > max ? s.slice(0, max) : s;
}

export function pickAllowed(v: unknown, allowed: Set<string>, max: number): string | null {
  const s = cleanText(v, max);
  if (!s) return null;
  return allowed.has(s) ? s : null;
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function encryptString(plaintext: string, keyB64: string): Promise<string> {
  const rawKey = Uint8Array.from(atob(keyB64), (c) => c.charCodeAt(0));
  if (rawKey.length !== 32) throw new Error("DATA_KEY_B64 must be 32 bytes base64");
  const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext));
  const packed = new Uint8Array(iv.length + enc.byteLength);
  packed.set(iv, 0);
  packed.set(new Uint8Array(enc), iv.length);
  let bin = "";
  for (const b of packed) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function safeJsonParse<T>(text: string): T | null {
  try { return JSON.parse(text) as T; } catch { return null; }
}
