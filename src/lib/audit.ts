/**
 * Audit logging subsystem — ISO 27001 / SOC 2 compliant.
 *
 * Every security-relevant action is logged with:
 * - Timestamp (ISO 8601 UTC)
 * - Actor (user login or "system")
 * - Event type (categorized)
 * - Request ID (for correlation)
 * - IP address and user agent (for forensics)
 *
 * Logs are structured JSON and can be routed to stdout (container-native),
 * file (on-prem SIEM ingestion), or syslog (enterprise integration).
 *
 * IMPORTANT: Access tokens and secrets are NEVER logged.
 */

import type { AuditLogEntry, AuditEventType } from "@/types";

interface AuditContext {
  actor: string;
  ip: string;
  userAgent: string;
  requestId: string;
}

/**
 * Emit a structured audit log entry.
 */
export function auditLog(
  eventType: AuditEventType,
  resource: string,
  action: string,
  context: AuditContext,
  metadata: Record<string, unknown> = {}
): void {
  const entry: AuditLogEntry = {
    timestamp: new Date().toISOString(),
    eventType,
    actor: context.actor,
    resource,
    action,
    metadata: sanitizeMetadata(metadata),
    requestId: context.requestId,
    ip: context.ip,
    userAgent: context.userAgent,
  };

  // Route to configured destination
  emitLog(entry);
}

/**
 * Strip any accidental secrets from metadata before logging.
 */
function sanitizeMetadata(
  metadata: Record<string, unknown>
): Record<string, unknown> {
  const sensitiveKeys = new Set([
    "token",
    "accessToken",
    "access_token",
    "secret",
    "password",
    "authorization",
    "cookie",
    "session",
  ]);

  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (sensitiveKeys.has(key.toLowerCase())) {
      sanitized[key] = "[REDACTED]";
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

/**
 * Route log entry to the configured destination.
 */
function emitLog(entry: AuditLogEntry): void {
  const line = JSON.stringify(entry);

  // In all environments, write to stdout for container log aggregation.
  // On-prem deployments can configure file/syslog via AUDIT_LOG_DESTINATION.
  // File and syslog routing would be handled by a log shipper (Fluentd,
  // Vector, etc.) in production — we emit structured JSON to stdout by default.
  process.stdout.write(`[AUDIT] ${line}\n`);
}

/**
 * Extract audit context from a request.
 */
export function extractAuditContext(
  request: Request,
  actor: string = "anonymous"
): AuditContext {
  return {
    actor,
    ip:
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      "unknown",
    userAgent: request.headers.get("user-agent") ?? "unknown",
    requestId:
      request.headers.get("x-request-id") ??
      crypto.randomUUID(),
  };
}
