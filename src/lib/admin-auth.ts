import crypto from "crypto";
import { cookies } from "next/headers";

const ADMIN_COOKIE_NAME = "aquapixel_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 hours

export function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || "admin@aquapixel.id")
      .trim()
      .toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "RizqiAdmin#2026",
    name: "Rizqi Maulana Abdul Aziz",
  };
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "aquapixel-owner-session-secret-v1-rizqi"
  );
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(
  email: string,
  password: string
): boolean {
  const creds = getAdminCredentials();
  const normalizedEmail = email.trim().toLowerCase();
  return (
    safeEqual(normalizedEmail, creds.email) &&
    safeEqual(password, creds.password)
  );
}

export async function createAdminSession(): Promise<void> {
  const creds = getAdminCredentials();
  const payload = {
    email: creds.email,
    role: "owner_admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  const token = `${payloadB64}.${sig}`;

  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token || !token.includes(".")) return false;

  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return false;

  const expectedSig = signPayload(payloadB64);
  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { email?: string; role?: string; exp?: number };

    const creds = getAdminCredentials();
    if (parsed.role !== "owner_admin") return false;
    if (parsed.email !== creds.email) return false;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
