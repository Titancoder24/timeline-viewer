"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { GitHubUser } from "@/types";

interface SessionState {
  user: GitHubUser | null;
  csrfToken: string | null;
  isLoading: boolean;
}

export function Header() {
  const [session, setSession] = useState<SessionState>({
    user: null,
    csrfToken: null,
    isLoading: true,
  });

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data: { ok: boolean; data: { user: GitHubUser; csrfToken: string } | null }) => {
        if (data.ok && data.data) {
          setSession({
            user: data.data.user,
            csrfToken: data.data.csrfToken,
            isLoading: false,
          });
        } else {
          setSession({ user: null, csrfToken: null, isLoading: false });
        }
      })
      .catch(() => {
        setSession({ user: null, csrfToken: null, isLoading: false });
      });
  }, []);

  return (
    <header className="sticky top-0 z-50 glass border-b border-surface-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-600/30 group-hover:shadow-brand-500/50 transition-shadow">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight text-surface-50">
              Timeline<span className="text-brand-400">Viewer</span>
            </span>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-4">
            {session.isLoading ? (
              <div className="skeleton h-8 w-24 rounded-lg" />
            ) : session.user ? (
              <div className="flex items-center gap-4">
                <Link
                  href="/dashboard"
                  className="text-sm text-surface-400 hover:text-surface-100 transition-colors"
                >
                  Dashboard
                </Link>
                <div className="flex items-center gap-2.5 bg-surface-800/60 rounded-full pl-1 pr-3 py-1">
                  <img
                    src={session.user.avatarUrl}
                    alt={session.user.login}
                    className="w-6 h-6 rounded-full ring-1 ring-surface-700"
                  />
                  <span className="text-sm font-medium text-surface-200">
                    {session.user.login}
                  </span>
                </div>
                <form action="/api/auth/logout" method="POST">
                  <button
                    type="submit"
                    className="text-xs text-surface-500 hover:text-danger transition-colors"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            ) : (
              <a
                href="/api/auth/github"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-800 hover:bg-surface-700 border border-surface-700 text-sm font-medium text-surface-100 transition-all"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
                Connect GitHub
              </a>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
