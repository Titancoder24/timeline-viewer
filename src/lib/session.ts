/**
 * Encrypted session management using iron-session.
 *
 * Sessions are sealed (encrypted + signed) using the SESSION_SECRET.
 * No plaintext tokens ever appear in cookies. The cookie is HttpOnly,
 * Secure, SameSite=Lax, and has a strict max-age.
 *
 * This approach works identically in cloud and on-prem deployments
 * because session state is stored in the cookie itself — no Redis
 * or database required.
 */

import { getIronSession, type IronSession } from "iron-session";
import { cookies } from "next/headers";
import type { SessionData } from "@/types";

const SESSION_OPTIONS = {
  password: process.env.SESSION_SECRET ?? "",
  cookieName: "tvs",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 8, // 8 hours — align with SOC 2 session timeout policies
    path: "/",
  },
};

/**
 * Get the current session. Returns an iron-session handle that can be
 * read, modified, and saved.
 */
export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, SESSION_OPTIONS);
}

/**
 * Check if a session is authenticated and not expired.
 */
export function isSessionValid(session: IronSession<SessionData>): boolean {
  if (!session.userId || !session.accessToken) return false;
  if (session.expiresAt && Date.now() > session.expiresAt) return false;
  return true;
}

/**
 * Generate a CSRF token for the session.
 */
export function generateCsrfToken(): string {
  return crypto.randomUUID();
}

/**
 * Validate a CSRF token against the session.
 */
export function validateCsrfToken(
  session: IronSession<SessionData>,
  token: string | null
): boolean {
  if (!token || !session.csrfToken) return false;
  // Constant-time comparison to prevent timing attacks
  const a = new TextEncoder().encode(token);
  const b = new TextEncoder().encode(session.csrfToken);
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return result === 0;
}
