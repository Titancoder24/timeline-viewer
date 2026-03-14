/**
 * Repository listing endpoint.
 *
 * Returns the authenticated user's repositories, sorted by last updated.
 * Rate-limited and audit-logged.
 */

import { NextResponse } from "next/server";
import { getSession, isSessionValid } from "@/lib/session";
import { createGitHubClient, fetchUserRepos } from "@/lib/github";
import { checkRateLimit } from "@/lib/rate-limit";
import { auditLog, extractAuditContext } from "@/lib/audit";
import type { ApiResponse, Repository } from "@/types";

export async function GET(
  request: Request
): Promise<NextResponse<ApiResponse<Repository[]>>> {
  const session = await getSession();
  const ctx = extractAuditContext(request, session.login ?? "anonymous");

  if (!isSessionValid(session)) {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Not authenticated" } },
      { status: 401 }
    );
  }

  // Rate limit
  const rl = checkRateLimit(`repos:${session.userId}`);
  if (!rl.allowed) {
    auditLog("security.rate_limit", "repos", "blocked", ctx);
    return NextResponse.json(
      { ok: false, error: { code: "RATE_LIMITED", message: "Too many requests" } },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds ?? 60) },
      }
    );
  }

  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") ?? "1");
  const perPage = Math.min(Number(url.searchParams.get("per_page") ?? "30"), 100);

  const client = createGitHubClient(session.accessToken!);
  const { repos, totalCount } = await fetchUserRepos(client, page, perPage);

  auditLog("repo.list", "repos", "list", ctx, { count: repos.length });

  return NextResponse.json({
    ok: true,
    data: repos,
    meta: { page, perPage, totalCount },
  });
}
