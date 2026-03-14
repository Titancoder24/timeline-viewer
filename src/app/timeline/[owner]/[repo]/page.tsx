"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { TimelineScrubber } from "@/components/timeline/timeline-scrubber";
import { PlaybackControls } from "@/components/timeline/playback-controls";
import { CommitDetail } from "@/components/timeline/commit-detail";
import { CommitList } from "@/components/timeline/commit-list";
import { SkeletonTimeline } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { TimelineEntry, ApiResponse } from "@/types";

export default function TimelinePage() {
  const params = useParams<{ owner: string; repo: string }>();
  const owner = params.owner;
  const repo = params.repo;

  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [frontendOnly, setFrontendOnly] = useState(false);
  const [page, setPage] = useState(1);
  const playIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch commits
  const fetchCommits = useCallback(
    async (pageNum: number, filterFrontend: boolean) => {
      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          owner,
          repo,
          page: String(pageNum),
          per_page: "30",
        });
        if (filterFrontend) {
          params.set("frontend_only", "true");
        }

        const res = await fetch(`/api/commits?${params.toString()}`);
        const data = (await res.json()) as ApiResponse<TimelineEntry[]>;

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

        // Reverse so oldest is first (timeline goes left to right)
        setEntries(data.data.reverse());
        setCurrentIndex(data.data.length - 1); // Start at latest
      } catch {
        setError("Failed to load commits. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [owner, repo]
  );

  useEffect(() => {
    void fetchCommits(page, frontendOnly);
  }, [fetchCommits, page, frontendOnly]);

  // Playback engine
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = 2000 / speed;
      playIntervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev >= entries.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, intervalMs);
    }

    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
        playIntervalRef.current = null;
      }
    };
  }, [isPlaying, speed, entries.length]);

  const handlePlayPause = useCallback(() => {
    if (currentIndex >= entries.length - 1 && !isPlaying) {
      // If at end, restart from beginning
      setCurrentIndex(0);
    }
    setIsPlaying((prev) => !prev);
  }, [currentIndex, entries.length, isPlaying]);

  const handleSeek = useCallback(
    (index: number) => {
      setCurrentIndex(index);
      setIsPlaying(false);
    },
    []
  );

  const currentEntry = entries[currentIndex];

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-surface-500 mb-6">
            <Link
              href="/dashboard"
              className="hover:text-surface-300 transition-colors"
            >
              Dashboard
            </Link>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
            <span className="text-surface-300 font-medium">
              {owner}/{repo}
            </span>
          </nav>

          {/* Page header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-surface-50">
                Visual Timeline
              </h1>
              <p className="mt-1 text-surface-400 text-sm">
                {owner}/{repo} — Scrub through the UI evolution
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void fetchCommits(page, frontendOnly)}
                isLoading={isLoading}
              >
                Refresh
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
              >
                Load More
              </Button>
            </div>
          </div>

          {/* Error state */}
          {error && (
            <div className="rounded-xl border border-danger/20 bg-danger/5 p-4 mb-8">
              <p className="text-sm text-danger">{error}</p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 text-danger"
                onClick={() => void fetchCommits(page, frontendOnly)}
              >
                Try again
              </Button>
            </div>
          )}

          {/* Loading state */}
          {isLoading && (
            <div className="space-y-6">
              <div className="skeleton h-12 w-full rounded-xl" />
              <div className="skeleton h-10 w-full rounded-xl" />
              <div className="grid lg:grid-cols-[1fr,340px] gap-6">
                <div className="skeleton h-96 rounded-2xl" />
                <SkeletonTimeline />
              </div>
            </div>
          )}

          {/* Timeline content */}
          {!isLoading && entries.length > 0 && (
            <div className="space-y-6">
              {/* Scrubber */}
              <div className="glass rounded-2xl p-6">
                <TimelineScrubber
                  entries={entries}
                  currentIndex={currentIndex}
                  onSeek={handleSeek}
                  isPlaying={isPlaying}
                />
              </div>

              {/* Controls */}
              <div className="glass rounded-xl px-4 py-3">
                <PlaybackControls
                  isPlaying={isPlaying}
                  onPlayPause={handlePlayPause}
                  onPrevious={() =>
                    handleSeek(Math.max(0, currentIndex - 1))
                  }
                  onNext={() =>
                    handleSeek(
                      Math.min(entries.length - 1, currentIndex + 1)
                    )
                  }
                  onFirst={() => handleSeek(0)}
                  onLast={() => handleSeek(entries.length - 1)}
                  speed={speed}
                  onSpeedChange={setSpeed}
                  canPrevious={currentIndex > 0}
                  canNext={currentIndex < entries.length - 1}
                  frontendOnly={frontendOnly}
                  onToggleFrontendOnly={() =>
                    setFrontendOnly((prev) => !prev)
                  }
                />
              </div>

              {/* Main content grid */}
              <div className="grid lg:grid-cols-[1fr,340px] gap-6">
                {/* Commit detail */}
                <div>
                  {currentEntry && <CommitDetail entry={currentEntry} />}
                </div>

                {/* Commit list sidebar */}
                <div className="hidden lg:block">
                  <CommitList
                    entries={entries}
                    currentIndex={currentIndex}
                    onSelect={handleSeek}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !error && entries.length === 0 && (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-surface-800 flex items-center justify-center mx-auto mb-4">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-surface-500"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-surface-300 mb-2">
                No commits found
              </h2>
              <p className="text-surface-500">
                {frontendOnly
                  ? "No commits with frontend changes found. Try disabling the UI-only filter."
                  : "This repository doesn't have any commits yet."}
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
