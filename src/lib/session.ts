import { createHmac, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export type Session =
  | { role: "admin"; email: string }
  | { role: "employee"; email: string; employeeId: number; name: string };

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable is not set");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function createSessionToken(session: Session): string {
  const payload = Buffer.from(JSON.stringify({ ...session, exp: Date.now() + SESSION_TTL_MS })).toString(
    "base64url"
  );
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): Session | null {
  if (!token) return null;
  const dotIndex = token.lastIndexOf(".");
  if (dotIndex === -1) return null;
  const payload = token.slice(0, dotIndex);
  const signature = token.slice(dotIndex + 1);

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof parsed.exp !== "number" || Date.now() > parsed.exp) return null;
    if (parsed.role === "admin" && typeof parsed.email === "string") {
      return { role: "admin", email: parsed.email };
    }
    if (
      parsed.role === "employee" &&
      typeof parsed.email === "string" &&
      typeof parsed.employeeId === "number" &&
      typeof parsed.name === "string"
    ) {
      return { role: "employee", email: parsed.email, employeeId: parsed.employeeId, name: parsed.name };
    }
    return null;
  } catch {
    return null;
  }
}

export function sessionMaxAgeSeconds(): number {
  return SESSION_TTL_MS / 1000;
}
