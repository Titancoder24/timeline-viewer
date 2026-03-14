/**
 * Environment variable validation.
 *
 * All env vars are validated at startup using Zod schemas. The app will refuse
 * to start if required variables are missing — fail-fast, not fail-silent.
 * This is critical for on-prem deployments where misconfiguration is common.
 */

import { z } from "zod";

const envSchema = z.object({
  GITHUB_CLIENT_ID: z
    .string()
    .min(1, "GITHUB_CLIENT_ID is required"),
  GITHUB_CLIENT_SECRET: z
    .string()
    .min(1, "GITHUB_CLIENT_SECRET is required"),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET must be at least 32 characters. Generate with: openssl rand -hex 32"),
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url("NEXT_PUBLIC_APP_URL must be a valid URL")
    .default("http://localhost:3000"),
  GITHUB_ENTERPRISE_URL: z
    .string()
    .url()
    .optional(),
  AUDIT_LOG_DESTINATION: z
    .enum(["stdout", "file", "syslog"])
    .default("stdout"),
  AUDIT_LOG_FILE_PATH: z
    .string()
    .optional(),
  RATE_LIMIT_RPM: z
    .coerce
    .number()
    .int()
    .min(1)
    .max(1000)
    .default(60),
  FIPS_MODE: z
    .enum(["true", "false"])
    .default("false"),
});

export type Env = z.infer<typeof envSchema>;

let _env: Env | null = null;

/**
 * Returns validated environment variables.
 * Throws a descriptive error at startup if any required var is missing.
 */
export function getEnv(): Env {
  if (_env) return _env;

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `  • ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(
      `\n╔══════════════════════════════════════════════╗\n` +
      `║  TIMELINE VIEWER — CONFIGURATION ERROR       ║\n` +
      `╚══════════════════════════════════════════════╝\n\n` +
      `The following environment variables are invalid or missing:\n\n` +
      `${formatted}\n\n` +
      `Copy .env.example to .env.local and fill in the values.\n`
    );
  }

  _env = result.data;
  return _env;
}

/**
 * GitHub API base URL — supports GitHub Enterprise Server.
 */
export function getGitHubApiUrl(): string {
  const env = getEnv();
  if (env.GITHUB_ENTERPRISE_URL) {
    return `${env.GITHUB_ENTERPRISE_URL}/api/v3`;
  }
  return "https://api.github.com";
}

/**
 * GitHub OAuth authorization URL.
 */
export function getGitHubAuthUrl(): string {
  const env = getEnv();
  if (env.GITHUB_ENTERPRISE_URL) {
    return `${env.GITHUB_ENTERPRISE_URL}/login/oauth/authorize`;
  }
  return "https://github.com/login/oauth/authorize";
}

/**
 * GitHub OAuth token exchange URL.
 */
export function getGitHubTokenUrl(): string {
  const env = getEnv();
  if (env.GITHUB_ENTERPRISE_URL) {
    return `${env.GITHUB_ENTERPRISE_URL}/login/oauth/access_token`;
  }
  return "https://github.com/login/oauth/access_token";
}
