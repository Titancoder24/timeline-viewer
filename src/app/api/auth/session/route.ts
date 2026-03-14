/**
 * Session status endpoint.
 *
 * Returns the current user's session state (without the access token).
 * Used by the client to check auth status and display user info.
 */

import { NextResponse } from "next/server";
import { getSession, isSessionValid } from "@/lib/session";
import type { ApiResponse, GitHubUser } from "@/types";

export async function GET(): Promise<NextResponse<ApiResponse<{ user: GitHubUser; csrfToken: string } | null>>> {
  const session = await getSession();

  if (!isSessionValid(session)) {
    return NextResponse.json({
      ok: true,
      data: null,
    });
  }

  return NextResponse.json({
    ok: true,
    data: {
      user: {
        id: session.userId!,
        login: session.login!,
        avatarUrl: session.avatarUrl!,
        name: null,
      },
      csrfToken: session.csrfToken!,
    },
  });
}
