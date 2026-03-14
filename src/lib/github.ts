/**
 * GitHub API client with security-first design.
 *
 * - Uses Octokit for type-safe API access
 * - Supports both github.com and GitHub Enterprise Server
 * - All API calls are authenticated with the user's OAuth token
 * - Rate limit headers are respected and surfaced
 * - No code content is ever stored server-side — everything stays client-side
 *   or in-memory during the request lifecycle
 */

import { Octokit } from "octokit";
import { getGitHubApiUrl } from "@/lib/env";
import type { Repository, TimelineCommit, CommitFile } from "@/types";

/**
 * Create an authenticated Octokit instance.
 */
export function createGitHubClient(accessToken: string): Octokit {
  return new Octokit({
    auth: accessToken,
    baseUrl: getGitHubApiUrl(),
    request: {
      timeout: 10_000, // 10s timeout — fail fast, don't hang
    },
  });
}

/**
 * Fetch repositories the authenticated user has access to.
 */
export async function fetchUserRepos(
  client: Octokit,
  page: number = 1,
  perPage: number = 30
): Promise<{ repos: Repository[]; totalCount: number }> {
  const response = await client.rest.repos.listForAuthenticatedUser({
    sort: "updated",
    direction: "desc",
    per_page: perPage,
    page,
    type: "all",
  });

  const repos: Repository[] = response.data.map((repo) => ({
    id: repo.id,
    fullName: repo.full_name,
    owner: repo.owner.login,
    name: repo.name,
    description: repo.description,
    defaultBranch: repo.default_branch,
    isPrivate: repo.private,
    language: repo.language,
    updatedAt: repo.updated_at ?? new Date().toISOString(),
    htmlUrl: repo.html_url,
  }));

  return { repos, totalCount: repos.length };
}

// ---------------------------------------------------------------------------
// Frontend file detection
// ---------------------------------------------------------------------------

const FRONTEND_EXTENSIONS = new Set([
  ".tsx",
  ".jsx",
  ".html",
  ".css",
  ".scss",
  ".sass",
  ".less",
  ".styl",
  ".vue",
  ".svelte",
  ".astro",
  ".mdx",
]);

const FRONTEND_PATH_PATTERNS = [
  /^src\/(components|pages|views|layouts|app|routes|screens)\//,
  /^(components|pages|views|layouts|app|routes|screens)\//,
  /^public\//,
  /^static\//,
  /^assets\//,
  /^styles?\//,
  /\.(module\.css|module\.scss)$/,
  /tailwind\.config/,
  /postcss\.config/,
  /\.storybook\//,
];

/**
 * Determine if a file path represents a frontend/UI file.
 */
export function isFrontendFile(filename: string): boolean {
  const ext = filename.substring(filename.lastIndexOf("."));
  if (FRONTEND_EXTENSIONS.has(ext)) return true;

  return FRONTEND_PATH_PATTERNS.some((pattern) => pattern.test(filename));
}

/**
 * Calculate a UI change significance score (0-100).
 * Higher scores = more visually impactful changes.
 */
function calculateUiChangeScore(files: CommitFile[]): number {
  let score = 0;
  const frontendFiles = files.filter((f) => isFrontendFile(f.filename));

  if (frontendFiles.length === 0) return 0;

  // Base score from number of frontend files changed
  score += Math.min(frontendFiles.length * 10, 40);

  // Bonus for CSS/style changes (visual impact)
  const styleChanges = frontendFiles.filter((f) =>
    /\.(css|scss|sass|less|styl)$/.test(f.filename) ||
    f.filename.includes("style") ||
    f.filename.includes("theme")
  );
  score += Math.min(styleChanges.length * 15, 30);

  // Bonus for component file changes
  const componentChanges = frontendFiles.filter((f) =>
    /\.(tsx|jsx|vue|svelte)$/.test(f.filename)
  );
  score += Math.min(componentChanges.length * 8, 20);

  // Bonus for large diffs (more lines = more visual change)
  const totalLines = frontendFiles.reduce(
    (sum, f) => sum + f.additions + f.deletions,
    0
  );
  score += Math.min(Math.floor(totalLines / 10), 10);

  return Math.min(score, 100);
}

/**
 * Fetch commits for a repository with full file change data.
 */
export async function fetchCommitsWithFiles(
  client: Octokit,
  owner: string,
  repo: string,
  options: {
    branch?: string;
    page?: number;
    perPage?: number;
    since?: string;
    until?: string;
  } = {}
): Promise<TimelineCommit[]> {
  const { branch, page = 1, perPage = 30, since, until } = options;

  // Fetch commit list
  const listResponse = await client.rest.repos.listCommits({
    owner,
    repo,
    sha: branch,
    per_page: perPage,
    page,
    since,
    until,
  });

  // Fetch detailed file info for each commit (in parallel, bounded)
  const CONCURRENCY = 5;
  const commits: TimelineCommit[] = [];

  for (let i = 0; i < listResponse.data.length; i += CONCURRENCY) {
    const batch = listResponse.data.slice(i, i + CONCURRENCY);
    const details = await Promise.all(
      batch.map((c) =>
        client.rest.repos.getCommit({ owner, repo, ref: c.sha })
      )
    );

    for (const detail of details) {
      const d = detail.data;
      const files: CommitFile[] = (d.files ?? []).map((f) => ({
        filename: f.filename,
        status: f.status as CommitFile["status"],
        additions: f.additions,
        deletions: f.deletions,
        patch: f.patch,
      }));

      const frontendFiles = files
        .filter((f) => isFrontendFile(f.filename))
        .map((f) => f.filename);

      commits.push({
        sha: d.sha,
        shortSha: d.sha.substring(0, 7),
        message: d.commit.message,
        author: {
          login: d.author?.login ?? d.commit.author?.name ?? "unknown",
          avatarUrl:
            d.author?.avatar_url ??
            `https://github.com/identicons/${d.commit.author?.name ?? "unknown"}.png`,
          date: d.commit.author?.date ?? new Date().toISOString(),
        },
        stats: {
          additions: d.stats?.additions ?? 0,
          deletions: d.stats?.deletions ?? 0,
          total: d.stats?.total ?? 0,
        },
        files,
        hasFrontendChanges: frontendFiles.length > 0,
        frontendFiles,
        htmlUrl: d.html_url,
      });
    }
  }

  return commits;
}

/**
 * Build timeline entries from commits with UI change scoring.
 */
export function buildTimelineEntries(
  commits: TimelineCommit[]
): Array<{
  commit: TimelineCommit;
  uiChangeScore: number;
}> {
  return commits.map((commit) => ({
    commit,
    uiChangeScore: calculateUiChangeScore([...commit.files]),
  }));
}
