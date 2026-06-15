import "server-only";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

const SESSION_COOKIE = "virtusight_session";
const SESSION_DURATION_HOURS = 24 * 7; // 1 week

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getSettings() {
  const rows = await db.select().from(schema.settings).where(eq(schema.settings.id, 1)).limit(1);
  return rows[0];
}

export async function createSessionToken(): Promise<string> {
  const settings = await getSettings();
  if (!settings) throw new Error("Settings not initialized");
  const secret = new TextEncoder().encode(settings.jwtSecret);
  const token = await new SignJWT({ authenticated: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_HOURS}h`)
    .sign(secret);
  return token;
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    // Always secure: dashboard is served via HTTPS through Cloudflare Tunnel,
    // and modern browsers (Chrome 80+, Firefox, Safari) require the Secure
    // flag on SameSite=Lax cookies when the site is HTTPS. Without it, the
    // cookie is silently dropped and middleware redirects back to /login.
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_HOURS * 3600,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  const settings = await getSettings();
  if (!settings) return false;
  try {
    const secret = new TextEncoder().encode(settings.jwtSecret);
    const { payload } = await jwtVerify(token, secret);
    return payload.authenticated === true;
  } catch {
    return false;
  }
}

export async function requireSession(): Promise<void> {
  if (!(await getSession())) {
    const err = new Error("Unauthorized");
    (err as any).statusCode = 401;
    throw err;
  }
}

export async function authenticate(password: string): Promise<boolean> {
  const settings = await getSettings();
  if (!settings) return false;
  return verifyPassword(password, settings.passwordHash);
}

export async function changePassword(newPassword: string): Promise<void> {
  const hash = await hashPassword(newPassword);
  await db.update(schema.settings).set({ passwordHash: hash, updatedAt: new Date() }).where(eq(schema.settings.id, 1));
}
