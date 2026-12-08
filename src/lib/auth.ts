import crypto from "node:crypto";
import { cookies } from "next/headers";

export const CART_COOKIE_NAME = "ucel_cart_sid";
export const ADMIN_COOKIE_NAME = "ucel_admin_session";

function getSigningSecret(): string {
  const raw =
    process.env.SESSION_SECRET ||
    process.env.DATABASE_URL ||
    "ucel-oto-maslak-2026-secret-key";
  return crypto.createHash("sha256").update(`uceloto:${raw}`).digest("hex");
}

export function signAdminToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + 1000 * 60 * 60 * 12 }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): string | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { u?: string; exp?: number };
    if (!data.u || !data.exp || data.exp < Date.now()) return null;
    return data.u;
  } catch {
    return null;
  }
}

export function verifyAdminCredentials(
  username: string,
  password: string
): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || "uceloto";
  const expectedPass = process.env.ADMIN_PASSWORD || "maslak2026";
  const uMatch =
    Buffer.byteLength(username) === Buffer.byteLength(expectedUser) &&
    crypto.timingSafeEqual(Buffer.from(username), Buffer.from(expectedUser));
  const pMatch =
    Buffer.byteLength(password) === Buffer.byteLength(expectedPass) &&
    crypto.timingSafeEqual(Buffer.from(password), Buffer.from(expectedPass));
  return uMatch && pMatch;
}

export async function isAdminAuthenticated(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export function isValidCartSessionId(value: string | null | undefined): value is string {
  return Boolean(value && /^[a-f0-9-]{16,64}$/i.test(value));
}

export async function getCartSessionId(
  preferredToken?: string | null
): Promise<string | null> {
  // İstemcinin localStorage/header ile gönderdiği oturum her zaman önceliklidir.
  // Çerez eski bir sepeti gösterebilir (önizleme/iframe ortamlarında Set-Cookie
  // gecikebilir); bu durumda çerezi öne almak kullanıcının dolu sepetini
  // "boş" gibi gösterir. Çerez yalnızca istemci token'ı yoksa kullanılır.
  if (isValidCartSessionId(preferredToken)) {
    return preferredToken;
  }
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(CART_COOKIE_NAME)?.value;
  if (isValidCartSessionId(cookieVal)) {
    return cookieVal;
  }
  return null;
}

export function createCartSessionId(): string {
  return crypto.randomUUID();
}
