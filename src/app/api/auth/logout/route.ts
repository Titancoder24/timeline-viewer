/**
 * Logout endpoint.
 *
 * Destroys the session and redirects to the landing page.
 * Audit-logged for compliance.
 */

import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { auditLog, extractAuditContext } from "@/lib/audit";
import { getEnv } from "@/lib/env";

export async function POST(request: Request): Promise<NextResponse> {
  const env = getEnv();
  const session = await getSession();
  const ctx = extractAuditContext(request, session.login ?? "unknown");

  auditLog("auth.logout", "session", "destroy", ctx);

  session.destroy();

  return NextResponse.redirect(`${env.NEXT_PUBLIC_APP_URL}/`, {
    status: 302,
  });
}
