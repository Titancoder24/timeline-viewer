/**
 * Commit timeline endpoint.
 *
 * Fetches commits for a specific repo with full file-change details,
 * frontend file detection, and UI change scoring.
 */

import { NextResponse } from "next/server";
import { getSession, isSessionValid } from "@/lib/session";
import {
  createGitHubClient,
  fetchCommitsWithFiles,
  buildTimelineEntries,
} from "@/lib/github";
import { checkRateLimit } from "@/lib/rate-limit";
import { auditLog, extractAuditContext } from "@/lib/audit";
import type { ApiResponse, TimelineEntry } from "@/types";

export async function GET(
  request: Request
): Promise<NextResponse<ApiResponse<TimelineEntry[]>>> {
  const session = await getSession();
  const ctx = extractAuditContext(request, session.login ?? "anonymous");

  if (!isSessionValid(session)) {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Not authenticated" } },
      { status: 401 }
    );
  }

  // Rate limit — commits API is heavier, so tighter limit
  const rl = checkRateLimit(`commits:${session.userId}`, 30);
  if (!rl.allowed) {
    auditLog("security.rate_limit", "commits", "blocked", ctx);
    return NextResponse.json(
      { ok: false, error: { code: "RATE_LIMITED", message: "Too many requests" } },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds ?? 60) },
      }
    );
  }

  const url = new URL(request.url);
  const owner = url.searchParams.get("owner");
  const repo = url.searchParams.get("repo");
  const branch = url.searchParams.get("branch") ?? undefined;
  const page = Number(url.searchParams.get("page") ?? "1");
  const perPage = Math.min(
    Number(url.searchParams.get("per_page") ?? "20"),
    50
  );
  const since = url.searchParams.get("since") ?? undefined;
  const until = url.searchParams.get("until") ?? undefined;
  const frontendOnly = url.searchParams.get("frontend_only") === "true";

  if (!owner || !repo) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "BAD_REQUEST",
          message: "owner and repo query parameters are required",
        },
      },
      { status: 400 }
    );
  }

  const client = createGitHubClient(session.accessToken!);
  const commits = await fetchCommitsWithFiles(client, owner, repo, {
    branch,
    page,
    perPage,
    since,
    until,
  });

  let entries = buildTimelineEntries(commits).map((entry) => ({
    ...entry,
    screenshotUrl: null,
    screenshotStatus: "pending" as const,
  }));

  // Filter to frontend-only changes if requested
  if (frontendOnly) {
    entries = entries.filter(
      (e) => e.commit.hasFrontendChanges
    );
  }

  auditLog("commits.fetch", `${owner}/${repo}`, "list", ctx, {
    branch,
    count: entries.length,
    frontendOnly,
  });

  return NextResponse.json({
    ok: true,
    data: entries,
    meta: { page, perPage, totalCount: entries.length },
  });
}
