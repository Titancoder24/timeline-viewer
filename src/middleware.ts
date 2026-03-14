/**
 * Next.js Edge Middleware.
 *
 * Runs on every request at the edge. Handles:
 * - Request ID injection for audit trail correlation
 * - Protected route authentication checks
 * - Security header enforcement
 */

import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PATHS = ["/dashboard", "/timeline", "/api/repos", "/api/commits"];
const PUBLIC_PATHS = ["/", "/api/auth", "/api/health"];

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // Inject request ID for audit correlation
  const requestId = crypto.randomUUID();
  const response = NextResponse.next();
  response.headers.set("x-request-id", requestId);

  // Check if this is a protected path
  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  if (isProtected && !isPublic) {
    // Check for session cookie (the actual validation happens in route handlers)
    const sessionCookie = request.cookies.get("tvs");
    if (!sessionCookie) {
      // Redirect to login for page requests, 401 for API requests
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { ok: false, error: { code: "UNAUTHORIZED", message: "Not authenticated" } },
          { status: 401, headers: { "x-request-id": requestId } }
        );
      }
      const loginUrl = new URL("/", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico (browser icon)
     * - public files
     */
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
