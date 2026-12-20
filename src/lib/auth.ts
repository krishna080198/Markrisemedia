import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "markrise_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    crypto
      .createHash("sha256")
      .update(process.env.ADMIN_PASSWORD || "unconfigured")
      .digest("hex")
  );
}

function sign(payload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
}

export function verifyAdminPassword(password: string): {
  ok: boolean;
  error?: string;
} {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured) {
    return {
      ok: false,
      error:
        "ADMIN_PASSWORD is not set. Add ADMIN_PASSWORD to .env.local (or Vercel environment variables) and restart the server.",
    };
  }

  const a = Buffer.from(password, "utf8");
  const b = Buffer.from(configured, "utf8");
  if (a.length !== b.length) return { ok: false, error: "Invalid password." };

  const match = crypto.timingSafeEqual(a, b);
  return match ? { ok: true } : { ok: false, error: "Invalid password." };
}

export function createSessionToken(): string {
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function isValidSessionToken(token?: string | null): boolean {
  if (!token || !process.env.ADMIN_PASSWORD) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expiresStr, nonce, signature] = parts;
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const expected = sign(`${expiresStr}.${nonce}`);
  const a = Buffer.from(signature, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return isValidSessionToken(token);
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
