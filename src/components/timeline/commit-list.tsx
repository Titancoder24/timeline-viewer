"use client";

import type { TimelineEntry } from "@/types";

interface CommitListProps {
  entries: TimelineEntry[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

export function CommitList({ entries, currentIndex, onSelect }: CommitListProps) {
  return (
    <div className="rounded-2xl border border-surface-800 bg-surface-900/50 overflow-hidden">
      <div className="px-4 py-3 border-b border-surface-800/50">
        <h3 className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
          Commit History
        </h3>
      </div>
      <div className="max-h-[600px] overflow-y-auto">
        {entries.map((entry, index) => {
          const isActive = index === currentIndex;
          const { commit } = entry;

          return (
            <button
              key={commit.sha}
              onClick={() => onSelect(index)}
              className={`
                w-full text-left px-4 py-3 border-b border-surface-800/30
                transition-all duration-150
                ${
                  isActive
                    ? "bg-brand-600/10 border-l-2 border-l-brand-500"
                    : "hover:bg-surface-800/30 border-l-2 border-l-transparent"
                }
              `}
            >
              <div className="flex items-start gap-3">
                {/* Timeline dot */}
                <div className="mt-1.5 shrink-0">
                  <div
                    className={`
                      w-2 h-2 rounded-full
                      ${
                        isActive
                          ? "bg-brand-400 timeline-dot-active"
                          : commit.hasFrontendChanges
                          ? "bg-brand-600"
                          : "bg-surface-700"
                      }
                    `}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm truncate ${
                      isActive
                        ? "text-surface-100 font-medium"
                        : "text-surface-300"
                    }`}
                  >
                    {commit.message.split("\n")[0]}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-mono text-surface-600">
                      {commit.shortSha}
                    </span>
                    <span className="text-[10px] text-surface-600">
                      {new Date(commit.author.date).toLocaleDateString(
                        "en-US",
                        { month: "short", day: "numeric" }
                      )}
                    </span>
                    {commit.hasFrontendChanges && (
                      <span className="text-[10px] text-brand-500 font-medium">
                        UI
                      </span>
                    )}
                  </div>
                </div>

                {/* Change indicator */}
                {entry.uiChangeScore > 0 && (
                  <div className="shrink-0 mt-1">
                    <div
                      className="h-1 rounded-full bg-brand-500"
                      style={{
                        width: `${Math.max(8, entry.uiChangeScore / 4)}px`,
                      }}
                    />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
