/**
 * GitHub OAuth callback endpoint.
 *
 * Validates the state parameter, exchanges the code for an access token,
 * fetches the user profile, and creates an encrypted session.
 *
 * Security:
 * - State parameter validated to prevent CSRF
 * - Token exchange happens server-side (code never exposed to client)
 * - Access token stored only in encrypted, HttpOnly cookie
 */

import { NextResponse } from "next/server";
import { getSession, generateCsrfToken } from "@/lib/session";
import { getEnv, getGitHubTokenUrl, getGitHubApiUrl } from "@/lib/env";
import { auditLog, extractAuditContext } from "@/lib/audit";

export async function GET(request: Request): Promise<NextResponse> {
  const env = getEnv();
  const ctx = extractAuditContext(request);
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  // Handle GitHub OAuth errors
  if (error) {
    auditLog("auth.login", "oauth", "github_error", ctx, { error });
    return NextResponse.redirect(
      `${env.NEXT_PUBLIC_APP_URL}/?error=github_denied`
    );
  }

  if (!code || !state) {
    auditLog("security.csrf_failure", "oauth", "missing_params", ctx);
    return NextResponse.redirect(
      `${env.NEXT_PUBLIC_APP_URL}/?error=invalid_request`
    );
  }

  // Validate OAuth state against session
  const session = await getSession();
  const storedState = session.oauthState;

  if (!storedState || storedState !== state) {
    auditLog("security.csrf_failure", "oauth", "state_mismatch", ctx);
    return NextResponse.redirect(
      `${env.NEXT_PUBLIC_APP_URL}/?error=csrf_failed`
    );
  }

  // Clear the OAuth state — single use only
  session.oauthState = undefined;

  // Exchange code for access token
  const tokenResponse = await fetch(getGitHubTokenUrl(), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
    }),
  });

  if (!tokenResponse.ok) {
    auditLog("auth.login", "oauth", "token_exchange_failed", ctx);
    return NextResponse.redirect(
      `${env.NEXT_PUBLIC_APP_URL}/?error=token_failed`
    );
  }

  const tokenData = (await tokenResponse.json()) as {
    access_token?: string;
    error?: string;
  };

  if (!tokenData.access_token || tokenData.error) {
    auditLog("auth.login", "oauth", "no_token", ctx, {
      error: tokenData.error,
    });
    return NextResponse.redirect(
      `${env.NEXT_PUBLIC_APP_URL}/?error=token_failed`
    );
  }

  // Fetch user profile
  const userResponse = await fetch(`${getGitHubApiUrl()}/user`, {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/json",
    },
  });

  if (!userResponse.ok) {
    auditLog("auth.login", "oauth", "user_fetch_failed", ctx);
    return NextResponse.redirect(
      `${env.NEXT_PUBLIC_APP_URL}/?error=profile_failed`
    );
  }

  const userData = (await userResponse.json()) as {
    id: number;
    login: string;
    avatar_url: string;
  };

  // Create session
  const csrfToken = generateCsrfToken();
  session.userId = userData.id;
  session.login = userData.login;
  session.avatarUrl = userData.avatar_url;
  session.accessToken = tokenData.access_token;
  session.csrfToken = csrfToken;
  session.createdAt = Date.now();
  session.expiresAt = Date.now() + 8 * 60 * 60 * 1000; // 8 hours
  await session.save();

  auditLog("auth.login", "oauth", "success", {
    ...ctx,
    actor: userData.login,
  });

  return NextResponse.redirect(`${env.NEXT_PUBLIC_APP_URL}/dashboard`);
}
