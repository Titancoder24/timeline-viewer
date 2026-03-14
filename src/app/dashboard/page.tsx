"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/ui/skeleton";
import type { Repository, ApiResponse } from "@/types";

export default function DashboardPage() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const fetchRepos = useCallback(async (pageNum: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/repos?page=${pageNum}&per_page=30`);
      const data = (await res.json()) as ApiResponse<Repository[]>;

      if (!data.ok) {
        if ("error" in data) {
          if (data.error.code === "UNAUTHORIZED") {
            window.location.href = "/api/auth/github";
            return;
          }
          setError(data.error.message);
        }
        return;
      }

      setRepos(data.data);
    } catch {
      setError("Failed to load repositories. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRepos(page);
  }, [fetchRepos, page]);

  const filteredRepos = repos.filter(
    (repo) =>
      repo.fullName.toLowerCase().includes(search.toLowerCase()) ||
      (repo.description ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (repo.language ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 animate-fade-in">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Page header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-surface-50">
              Your Repositories
            </h1>
            <p className="mt-2 text-surface-400">
              Select a repository to explore its visual timeline
            </p>
          </div>

          {/* Search & filters */}
          <div className="flex items-center gap-4 mb-8">
            <div className="relative flex-1 max-w-md">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                type="search"
                placeholder="Search repositories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-surface-900 border border-surface-800 rounded-xl text-sm text-surface-100 placeholder:text-surface-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void fetchRepos(page)}
              isLoading={isLoading}
            >
              Refresh
            </Button>
          </div>

          {/* Error state */}
          {error && (
            <div className="rounded-xl border border-danger/20 bg-danger/5 p-4 mb-8">
              <p className="text-sm text-danger">{error}</p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 text-danger"
                onClick={() => void fetchRepos(page)}
              >
                Try again
              </Button>
            </div>
          )}

          {/* Loading state */}
          {isLoading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          )}

          {/* Repos grid */}
          {!isLoading && !error && (
            <>
              {filteredRepos.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-surface-500 text-lg">
                    {search
                      ? "No repositories match your search"
                      : "No repositories found"}
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredRepos.map((repo) => (
                    <Link
                      key={repo.id}
                      href={`/timeline/${repo.owner}/${repo.name}`}
                      className="group rounded-xl border border-surface-800 bg-surface-900/50 p-5 hover:border-brand-500/30 hover:bg-surface-900 transition-all duration-200"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-surface-100 group-hover:text-brand-400 transition-colors truncate">
                            {repo.name}
                          </h3>
                          <p className="text-xs text-surface-500 truncate">
                            {repo.owner}
                          </p>
                        </div>
                        {repo.isPrivate && (
                          <Badge variant="warning">Private</Badge>
                        )}
                      </div>

                      {repo.description && (
                        <p className="text-sm text-surface-400 line-clamp-2 mb-4">
                          {repo.description}
                        </p>
                      )}

                      <div className="flex items-center gap-3 mt-auto">
                        {repo.language && (
                          <Badge variant="info">{repo.language}</Badge>
                        )}
                        <span className="text-xs text-surface-600">
                          Updated{" "}
                          {new Date(repo.updatedAt).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </span>
                      </div>

                      {/* Hover indicator */}
                      <div className="mt-4 pt-3 border-t border-surface-800 flex items-center gap-2 text-xs text-surface-600 group-hover:text-brand-400 transition-colors">
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        View timeline
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Pagination */}
              <div className="flex items-center justify-center gap-4 mt-10">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="text-sm text-surface-500">Page {page}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={repos.length < 30}
                >
                  Next
                </Button>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
