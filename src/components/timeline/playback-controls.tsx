"use client";

import { Button } from "@/components/ui/button";

interface PlaybackControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onFirst: () => void;
  onLast: () => void;
  speed: 1 | 2 | 4;
  onSpeedChange: (speed: 1 | 2 | 4) => void;
  canPrevious: boolean;
  canNext: boolean;
  frontendOnly: boolean;
  onToggleFrontendOnly: () => void;
}

export function PlaybackControls({
  isPlaying,
  onPlayPause,
  onPrevious,
  onNext,
  onFirst,
  onLast,
  speed,
  onSpeedChange,
  canPrevious,
  canNext,
  frontendOnly,
  onToggleFrontendOnly,
}: PlaybackControlsProps) {
  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      {/* Navigation controls */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={onFirst}
          disabled={!canPrevious}
          aria-label="First commit"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="19 20 9 12 19 4 19 20" />
            <line x1="5" y1="19" x2="5" y2="5" />
          </svg>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onPrevious}
          disabled={!canPrevious}
          aria-label="Previous commit"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="19 20 9 12 19 4 19 20" />
          </svg>
        </Button>

        <Button
          variant={isPlaying ? "secondary" : "primary"}
          size="md"
          onClick={onPlayPause}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="mx-1"
        >
          {isPlaying ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          )}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onNext}
          disabled={!canNext}
          aria-label="Next commit"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="5 4 15 12 5 20 5 4" />
          </svg>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onLast}
          disabled={!canNext}
          aria-label="Last commit"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="5 4 15 12 5 20 5 4" />
            <line x1="19" y1="5" x2="19" y2="19" />
          </svg>
        </Button>
      </div>

      {/* Speed & filter controls */}
      <div className="flex items-center gap-3">
        {/* Speed selector */}
        <div className="flex items-center gap-1 bg-surface-900 rounded-lg p-0.5 border border-surface-800">
          {([1, 2, 4] as const).map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              className={`
                px-2.5 py-1 rounded-md text-xs font-medium transition-all
                ${
                  speed === s
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-surface-400 hover:text-surface-200"
                }
              `}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Frontend-only filter */}
        <button
          onClick={onToggleFrontendOnly}
          className={`
            flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border
            ${
              frontendOnly
                ? "bg-brand-600/10 text-brand-400 border-brand-500/30"
                : "bg-surface-900 text-surface-400 border-surface-800 hover:text-surface-200"
            }
          `}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
          UI only
        </button>
      </div>
    </div>
  );
}
