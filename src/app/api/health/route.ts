/**
 * Health check endpoint.
 *
 * Used by load balancers, Kubernetes probes, and monitoring systems.
 * Returns service status and version information.
 *
 * Does NOT require authentication — this is intentional for infrastructure.
 */

import { NextResponse } from "next/server";

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: "healthy",
    service: "timeline-viewer",
    version: process.env.npm_package_version ?? "1.0.0",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
}
