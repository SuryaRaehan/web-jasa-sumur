import type { Env } from "./security";

interface TurnstileVerifyResponse {
  success: boolean;
  "error-codes"?: string[];
}

export async function verifyTurnstile(token: string, ip: string, env: Env): Promise<boolean> {
  const secret = (env.TURNSTILE_SECRET_KEY || "").trim();
  if (!secret) return false;
  if (!token || token.length > 4096) return false;
  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  if (ip && ip !== "0.0.0.0") body.set("remoteip", ip);

  const resp = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  if (!resp.ok) return false;
  const data = (await resp.json()) as TurnstileVerifyResponse;
  return data.success === true;
}
