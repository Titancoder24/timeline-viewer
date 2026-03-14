/**
 * GitHub OAuth initiation endpoint.
 *
 * Generates a cryptographically random state parameter to prevent CSRF,
 * stores it in the session, and redirects to GitHub's authorization page.
 *
 * Security: Uses crypto.randomUUID() for state — not guessable.
 */

import { NextResponse } from "next/server";
import { getSession, generateCsrfToken } from "@/lib/session";
import { getEnv, getGitHubAuthUrl } from "@/lib/env";
import { auditLog, extractAuditContext } from "@/lib/audit";

export async function GET(request: Request): Promise<NextResponse> {
  const env = getEnv();
  const session = await getSession();
  const ctx = extractAuditContext(request);

  // Generate OAuth state to prevent CSRF attacks
  const state = crypto.randomUUID();
  const csrfToken = generateCsrfToken();

  // Store state in session for verification on callback
  session.csrfToken = csrfToken;
  session.oauthState = state;
  await session.save();

  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: `${env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
    scope: "repo read:user",
    state,
    allow_signup: "false",
  });

  const authUrl = `${getGitHubAuthUrl()}?${params.toString()}`;

  auditLog("auth.login", "oauth", "initiate", ctx, {
    redirectTo: "github",
  });

  return NextResponse.redirect(authUrl);
}
