/**
 * Core domain types for Timeline Viewer.
 *
 * All types are immutable (readonly) by default to prevent accidental mutation
 * and support auditability — a key requirement for ISO 27001 / SOC 2 posture.
 */

// ---------------------------------------------------------------------------
// GitHub domain models
// ---------------------------------------------------------------------------

export interface GitHubUser {
  readonly id: number;
  readonly login: string;
  readonly avatarUrl: string;
  readonly name: string | null;
}

export interface Repository {
  readonly id: number;
  readonly fullName: string;
  readonly owner: string;
  readonly name: string;
  readonly description: string | null;
  readonly defaultBranch: string;
  readonly isPrivate: boolean;
  readonly language: string | null;
  readonly updatedAt: string;
  readonly htmlUrl: string;
}

export interface CommitFile {
  readonly filename: string;
  readonly status: "added" | "removed" | "modified" | "renamed";
  readonly additions: number;
  readonly deletions: number;
  readonly patch?: string;
}

export interface TimelineCommit {
  readonly sha: string;
  readonly shortSha: string;
  readonly message: string;
  readonly author: {
    readonly login: string;
    readonly avatarUrl: string;
    readonly date: string;
  };
  readonly stats: {
    readonly additions: number;
    readonly deletions: number;
    readonly total: number;
  };
  readonly files: readonly CommitFile[];
  readonly hasFrontendChanges: boolean;
  readonly frontendFiles: readonly string[];
  readonly htmlUrl: string;
}

// ---------------------------------------------------------------------------
// Timeline UI models
// ---------------------------------------------------------------------------

export interface TimelineEntry {
  readonly commit: TimelineCommit;
  readonly screenshotUrl: string | null;
  readonly screenshotStatus: "pending" | "capturing" | "ready" | "failed";
  readonly uiChangeScore: number; // 0-100 significance score
}

export interface TimelineState {
  readonly entries: readonly TimelineEntry[];
  readonly currentIndex: number;
  readonly isPlaying: boolean;
  readonly playbackSpeed: 1 | 2 | 4;
  readonly isLoading: boolean;
  readonly error: string | null;
}

// ---------------------------------------------------------------------------
// Session / Auth models
// ---------------------------------------------------------------------------

export interface SessionData {
  userId: number;
  login: string;
  avatarUrl: string;
  accessToken: string;
  csrfToken: string;
  createdAt: number;
  expiresAt: number;
  oauthState?: string;
}

// ---------------------------------------------------------------------------
// API response envelopes — consistent across all endpoints
// ---------------------------------------------------------------------------

export interface ApiSuccessResponse<T> {
  readonly ok: true;
  readonly data: T;
  readonly meta?: {
    readonly page?: number;
    readonly perPage?: number;
    readonly totalCount?: number;
  };
}

export interface ApiErrorResponse {
  readonly ok: false;
  readonly error: {
    readonly code: string;
    readonly message: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// ---------------------------------------------------------------------------
// Audit log models — ISO 27001 / SOC 2 compliance
// ---------------------------------------------------------------------------

export interface AuditLogEntry {
  readonly timestamp: string;
  readonly eventType: AuditEventType;
  readonly actor: string;
  readonly resource: string;
  readonly action: string;
  readonly metadata: Record<string, unknown>;
  readonly requestId: string;
  readonly ip: string;
  readonly userAgent: string;
}

export type AuditEventType =
  | "auth.login"
  | "auth.logout"
  | "auth.token_refresh"
  | "repo.list"
  | "repo.access"
  | "commits.fetch"
  | "timeline.view"
  | "timeline.export"
  | "security.rate_limit"
  | "security.csrf_failure"
  | "security.invalid_session";
