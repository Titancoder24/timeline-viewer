/**
 * In-memory sliding-window rate limiter.
 *
 * Production deployments behind a load balancer should use Redis-backed
 * rate limiting. This in-memory implementation is suitable for single-node
 * and on-prem deployments.
 *
 * Rate limits are tracked per session to prevent abuse without affecting
 * other users.
 */

interface RateLimitWindow {
  timestamps: number[];
  blockedUntil: number | null;
}

const windows = new Map<string, RateLimitWindow>();

// Cleanup stale entries every 5 minutes to prevent memory leaks
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
const MAX_WINDOW_AGE_MS = 10 * 60 * 1000;

let cleanupTimer: ReturnType<typeof setInterval> | null = null;

function ensureCleanupScheduled(): void {
  if (cleanupTimer) return;
  cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, window] of windows.entries()) {
      const latest = window.timestamps[window.timestamps.length - 1];
      if (latest === undefined || now - latest > MAX_WINDOW_AGE_MS) {
        windows.delete(key);
      }
    }
  }, CLEANUP_INTERVAL_MS);
  // Allow the process to exit even if the timer is still running
  if (cleanupTimer && typeof cleanupTimer === "object" && "unref" in cleanupTimer) {
    cleanupTimer.unref();
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  retryAfterSeconds: number | null;
}

/**
 * Check and consume a rate limit token.
 *
 * @param key - Unique identifier (e.g., session ID or IP)
 * @param maxRequests - Maximum requests per window
 * @param windowMs - Window duration in milliseconds (default: 60s)
 */
export function checkRateLimit(
  key: string,
  maxRequests: number = 60,
  windowMs: number = 60_000
): RateLimitResult {
  ensureCleanupScheduled();

  const now = Date.now();
  let window = windows.get(key);

  if (!window) {
    window = { timestamps: [], blockedUntil: null };
    windows.set(key, window);
  }

  // Check if currently blocked
  if (window.blockedUntil && now < window.blockedUntil) {
    return {
      allowed: false,
      remaining: 0,
      limit: maxRequests,
      retryAfterSeconds: Math.ceil((window.blockedUntil - now) / 1000),
    };
  }

  // Slide the window: remove timestamps older than windowMs
  window.timestamps = window.timestamps.filter((t) => now - t < windowMs);
  window.blockedUntil = null;

  if (window.timestamps.length >= maxRequests) {
    // Block for the remainder of the window
    const oldestInWindow = window.timestamps[0];
    const retryAfterMs = oldestInWindow !== undefined
      ? windowMs - (now - oldestInWindow)
      : windowMs;
    window.blockedUntil = now + retryAfterMs;

    return {
      allowed: false,
      remaining: 0,
      limit: maxRequests,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  // Allow and record
  window.timestamps.push(now);

  return {
    allowed: true,
    remaining: maxRequests - window.timestamps.length,
    limit: maxRequests,
    retryAfterSeconds: null,
  };
}
