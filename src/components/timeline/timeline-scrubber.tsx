"use client";

import { useCallback, useRef, useEffect, type MouseEvent } from "react";
import type { TimelineEntry } from "@/types";

interface TimelineScrubberProps {
  entries: TimelineEntry[];
  currentIndex: number;
  onSeek: (index: number) => void;
  isPlaying: boolean;
}

export function TimelineScrubber({
  entries,
  currentIndex,
  onSeek,
  isPlaying,
}: TimelineScrubberProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const handleTrackClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!trackRef.current || entries.length === 0) return;
      const rect = trackRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pct = x / rect.width;
      const index = Math.round(pct * (entries.length - 1));
      onSeek(Math.max(0, Math.min(entries.length - 1, index)));
    },
    [entries.length, onSeek]
  );

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onSeek(Math.max(0, currentIndex - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onSeek(Math.min(entries.length - 1, currentIndex + 1));
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [currentIndex, entries.length, onSeek]);

  if (entries.length === 0) return null;

  const progress =
    entries.length > 1 ? (currentIndex / (entries.length - 1)) * 100 : 0;

  return (
    <div className="w-full">
      {/* Track */}
      <div
        ref={trackRef}
        onClick={handleTrackClick}
        className="relative h-12 cursor-pointer group"
        role="slider"
        aria-label="Timeline scrubber"
        aria-valuemin={0}
        aria-valuemax={entries.length - 1}
        aria-valuenow={currentIndex}
        tabIndex={0}
      >
        {/* Background track */}
        <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-1 bg-surface-800 rounded-full">
          {/* Progress fill */}
          <div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Commit dots */}
        {entries.map((entry, i) => {
          const left =
            entries.length > 1
              ? (i / (entries.length - 1)) * 100
              : 50;
          const isActive = i === currentIndex;
          const hasFrontend = entry.commit.hasFrontendChanges;
          const score = entry.uiChangeScore;

          return (
            <button
              key={entry.commit.sha}
              onClick={(e) => {
                e.stopPropagation();
                onSeek(i);
              }}
              className={`
                absolute top-1/2 -translate-y-1/2 -translate-x-1/2
                rounded-full transition-all duration-200
                ${
                  isActive
                    ? "w-4 h-4 bg-brand-400 ring-4 ring-brand-500/30 timeline-dot-active z-10"
                    : hasFrontend
                    ? score > 50
                      ? "w-2.5 h-2.5 bg-brand-500 hover:bg-brand-400 hover:scale-150 z-5"
                      : "w-2 h-2 bg-brand-600/80 hover:bg-brand-500 hover:scale-150"
                    : "w-1.5 h-1.5 bg-surface-600 hover:bg-surface-400 hover:scale-150"
                }
              `}
              style={{ left: `${left}%` }}
              aria-label={`Commit ${entry.commit.shortSha}: ${entry.commit.message.substring(0, 50)}`}
            />
          );
        })}

        {/* Playback head */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none z-20"
          style={{ left: `${progress}%` }}
        >
          {isPlaying && (
            <div className="w-6 h-6 rounded-full bg-brand-400/20 animate-ping absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          )}
        </div>
      </div>

      {/* Time labels */}
      <div className="flex items-center justify-between mt-1 text-[10px] text-surface-600 font-mono">
        {entries.length > 0 && (
          <>
            <span>
              {new Date(
                entries[0]!.commit.author.date
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
            <span>
              {currentIndex + 1} / {entries.length} commits
            </span>
            <span>
              {new Date(
                entries[entries.length - 1]!.commit.author.date
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
