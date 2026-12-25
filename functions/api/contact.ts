import {
  assertJsonPost, badRequest, cleanText, encryptString, getClientIp, json,
  pickAllowed, safeJsonParse, sha256Hex, ALLOWED_AREAS, ALLOWED_SERVICES, LIMITS,
  type Env,
} from "../lib/security";
import { verifyTurnstile } from "../lib/turnstile";

interface ContactPayload {
  name?: unknown;
  area?: unknown;
  service?: unknown;
  need?: unknown;
  message?: unknown;
  phone?: unknown;
  turnstileToken?: unknown;
  company?: unknown;
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const { request, env } = ctx;
  const guard = assertJsonPost(request, env);
  if (guard) return guard;

  const ip = getClientIp(request);
  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > 4096) return badRequest("Payload terlalu besar", 413);

  let raw: string;
  try { raw = await request.text(); } catch { return badRequest("Body tidak valid"); }
  if (raw.length > 4096) return badRequest("Payload terlalu besar", 413);
  const body = safeJsonParse<ContactPayload>(raw);
  if (!body || typeof body !== "object") return badRequest("JSON tidak valid");
  if (cleanText(body.company, 50)) return json({ ok: true });

  const name = cleanText(body.name, LIMITS.nameMax);
  const message = cleanText(body.message, LIMITS.messageMax);
  const area = pickAllowed(body.area, ALLOWED_AREAS, LIMITS.areaMax);
  const service = pickAllowed(body.service ?? body.need, ALLOWED_SERVICES, LIMITS.serviceMax);
  const phone = cleanText(body.phone, LIMITS.phoneMax);
  const turnstileToken = cleanText(body.turnstileToken, 4096);

  if (name.length < LIMITS.nameMin) return badRequest("Nama tidak valid");
  if (!area) return badRequest("Area tidak valid");
  if (!service) return badRequest("Layanan tidak valid");
  if (message.length > 0 && message.length < LIMITS.messageMin) return badRequest("Pesan terlalu singkat");
  // Phone is not collected by the public form (PII minimization). Reject if unexpectedly sent.
  if (phone) return badRequest("Field tidak diizinkan", 400);

  const turnstileOk = await verifyTurnstile(turnstileToken, ip, env);
  if (!turnstileOk) return badRequest("Verifikasi keamanan gagal. Coba lagi.", 403);
  const ipHash = await sha256Hex(`lead:${ip}`);
  const windowStart = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const countRow = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM leads WHERE kind='contact' AND ip_hash=? AND created_at >= ?"
  ).bind(ipHash, windowStart).first<{ c: number }>();
  if ((countRow?.c || 0) >= 5) return badRequest("Terlalu banyak permintaan. Coba beberapa menit lagi.", 429);

  if (!env.DATA_KEY_B64) return badRequest("Server belum dikonfigurasi", 503);

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const nameEnc = await encryptString(name, env.DATA_KEY_B64);
  const messageEnc = await encryptString(message || "-", env.DATA_KEY_B64);
  const metaEnc = await encryptString(JSON.stringify({ phone: phone || "", ua: (request.headers.get("user-agent") || "").slice(0, 160) }), env.DATA_KEY_B64);

  await env.DB.prepare(
    "INSERT INTO leads (id, kind, created_at, ip_hash, area, service, rating, name_enc, message_enc, meta_enc) VALUES (?,'contact',?,?,?,?,NULL,?,?,?)"
  ).bind(id, createdAt, ipHash, area, service, nameEnc, messageEnc, metaEnc).run();
  if (env.ADMIN_NOTIFY_WEBHOOK) {
    ctx.waitUntil(fetch(env.ADMIN_NOTIFY_WEBHOOK, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "contact", id, createdAt, area, service, note: "New lead (details stored encrypted in D1)" }),
    }).catch(() => undefined));
  }

  return json({ ok: true, id });
};
