"use client";

import type { TimelineEntry } from "@/types";
import { Badge } from "@/components/ui/badge";

interface CommitDetailProps {
  entry: TimelineEntry;
}

export function CommitDetail({ entry }: CommitDetailProps) {
  const { commit } = entry;

  return (
    <div className="rounded-2xl border border-surface-800 bg-surface-900/50 overflow-hidden animate-fade-in">
      {/* Commit header */}
      <div className="p-6 border-b border-surface-800/50">
        <div className="flex items-start gap-4">
          <img
            src={commit.author.avatarUrl}
            alt={commit.author.login}
            className="w-10 h-10 rounded-full ring-2 ring-surface-700 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-base font-semibold text-surface-100 leading-snug">
              {commit.message.split("\n")[0]}
            </p>
            {commit.message.includes("\n") && (
              <p className="text-sm text-surface-500 mt-1 line-clamp-2">
                {commit.message.split("\n").slice(1).join(" ").trim()}
              </p>
            )}
            <div className="flex items-center gap-3 mt-3">
              <span className="text-xs text-surface-400 font-medium">
                {commit.author.login}
              </span>
              <span className="text-xs text-surface-600">
                {new Date(commit.author.date).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </span>
              <a
                href={commit.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-brand-400 hover:text-brand-300 font-mono transition-colors"
              >
                {commit.shortSha}
              </a>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            {entry.uiChangeScore > 0 && (
              <Badge
                variant={
                  entry.uiChangeScore > 70
                    ? "success"
                    : entry.uiChangeScore > 30
                    ? "info"
                    : "default"
                }
              >
                UI: {entry.uiChangeScore}%
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="px-6 py-3 border-b border-surface-800/50 flex items-center gap-6">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-success font-mono">
            +{commit.stats.additions}
          </span>
          <span className="text-danger font-mono">
            -{commit.stats.deletions}
          </span>
        </div>
        <span className="text-xs text-surface-600">
          {commit.files.length} file{commit.files.length !== 1 ? "s" : ""}{" "}
          changed
        </span>
        {commit.hasFrontendChanges && (
          <span className="text-xs text-brand-400">
            {commit.frontendFiles.length} frontend file
            {commit.frontendFiles.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* File list */}
      <div className="p-4 max-h-80 overflow-y-auto">
        <div className="space-y-1">
          {commit.files.map((file) => {
            const isFrontend = commit.frontendFiles.includes(file.filename);
            return (
              <div
                key={file.filename}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg text-xs
                  ${isFrontend ? "bg-brand-500/5 border border-brand-500/10" : "hover:bg-surface-800/50"}
                `}
              >
                {/* Status indicator */}
                <span
                  className={`shrink-0 w-1.5 h-1.5 rounded-full ${
                    file.status === "added"
                      ? "bg-success"
                      : file.status === "removed"
                      ? "bg-danger"
                      : file.status === "renamed"
                      ? "bg-warning"
                      : "bg-brand-400"
                  }`}
                />

                {/* Filename */}
                <span
                  className={`flex-1 font-mono truncate ${
                    isFrontend ? "text-brand-300" : "text-surface-400"
                  }`}
                >
                  {file.filename}
                </span>

                {/* Change stats */}
                <div className="shrink-0 flex items-center gap-2 font-mono">
                  {file.additions > 0 && (
                    <span className="text-success">+{file.additions}</span>
                  )}
                  {file.deletions > 0 && (
                    <span className="text-danger">-{file.deletions}</span>
                  )}
                </div>

                {/* Frontend badge */}
                {isFrontend && (
                  <Badge variant="info" className="shrink-0">
                    UI
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Diff preview for frontend files */}
      {commit.frontendFiles.length > 0 && (
        <div className="border-t border-surface-800/50 p-4">
          <h4 className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">
            Frontend Changes Preview
          </h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {commit.files
              .filter(
                (f) =>
                  commit.frontendFiles.includes(f.filename) && f.patch
              )
              .slice(0, 3) // Show max 3 diffs
              .map((file) => (
                <div
                  key={file.filename}
                  className="rounded-lg bg-surface-950 border border-surface-800 overflow-hidden"
                >
                  <div className="px-3 py-1.5 bg-surface-900 border-b border-surface-800">
                    <span className="text-[11px] font-mono text-surface-400">
                      {file.filename}
                    </span>
                  </div>
                  <pre className="p-3 text-[11px] font-mono leading-relaxed overflow-x-auto">
                    {file.patch
                      ?.split("\n")
                      .slice(0, 20)
                      .map((line, i) => (
                        <div
                          key={i}
                          className={
                            line.startsWith("+")
                              ? "diff-add"
                              : line.startsWith("-")
                              ? "diff-remove"
                              : "text-surface-500"
                          }
                        >
                          {line}
                        </div>
                      ))}
                    {(file.patch?.split("\n").length ?? 0) > 20 && (
                      <div className="text-surface-600 mt-1">
                        ... {(file.patch?.split("\n").length ?? 0) - 20} more
                        lines
                      </div>
                    )}
                  </pre>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
