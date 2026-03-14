import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-brand-950/30 via-surface-950 to-surface-950 pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-brand-600/8 rounded-full blur-[120px] pointer-events-none" />

          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center">
            {/* Trust badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-800/60 border border-surface-700/50 text-xs text-surface-400 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              Zero data retention &bull; SOC 2 ready &bull; On-prem compatible
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
              <span className="text-surface-50">See how your UI</span>
              <br />
              <span className="bg-gradient-to-r from-brand-400 via-brand-300 to-brand-500 bg-clip-text text-transparent">
                evolved over time
              </span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-surface-400 max-w-2xl mx-auto leading-relaxed">
              Connect your GitHub repo and replay your application&apos;s visual journey —
              commit by commit. Built for the age of AI-assisted development where
              changes happen faster than humans can track.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="/api/auth/github"
                className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-lg shadow-xl shadow-brand-600/25 hover:shadow-brand-500/30 transition-all duration-200 hover:-translate-y-0.5"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
                Connect GitHub to Start
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-xl text-surface-300 hover:text-surface-100 font-medium transition-colors"
              >
                How it works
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
                  <path d="M7 13l5 5 5-5M7 6l5 5 5-5" />
                </svg>
              </a>
            </div>

            {/* Social proof / tool logos */}
            <div className="mt-16 pt-10 border-t border-surface-800/50">
              <p className="text-xs text-surface-600 uppercase tracking-widest mb-6">
                Works with repos built by any AI coding tool
              </p>
              <div className="flex items-center justify-center gap-8 text-surface-600">
                <span className="text-sm font-medium">Claude Code</span>
                <span className="text-surface-800">&bull;</span>
                <span className="text-sm font-medium">Cursor</span>
                <span className="text-surface-800">&bull;</span>
                <span className="text-sm font-medium">Copilot</span>
                <span className="text-surface-800">&bull;</span>
                <span className="text-sm font-medium">Codex</span>
                <span className="text-surface-800">&bull;</span>
                <span className="text-sm font-medium">Windsurf</span>
                <span className="text-surface-800">&bull;</span>
                <span className="text-sm font-medium">Cline</span>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-24 relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-surface-50">
                Three steps to visual clarity
              </h2>
              <p className="mt-3 text-surface-400 text-lg">
                No code leaves your environment. Ever.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: "01",
                  title: "Connect",
                  description:
                    "Authenticate with GitHub OAuth. We request only the minimum scopes needed — repo read access. Your tokens are encrypted in transit and at rest.",
                  icon: (
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
                    </svg>
                  ),
                },
                {
                  step: "02",
                  title: "Analyze",
                  description:
                    "We walk your commit history and detect frontend changes — components, styles, layouts. Every file is classified and scored for visual impact.",
                  icon: (
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
                    </svg>
                  ),
                },
                {
                  step: "03",
                  title: "Replay",
                  description:
                    "Scrub through your visual timeline. See exactly which commits changed the UI, compare before/after, and share insights with your team.",
                  icon: (
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  ),
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="group relative rounded-2xl border border-surface-800 bg-surface-900/50 p-8 hover:border-brand-500/30 hover:bg-surface-900 transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-600/10 border border-brand-500/20 flex items-center justify-center text-brand-400 group-hover:bg-brand-600/20 transition-colors">
                      {item.icon}
                    </div>
                    <span className="text-xs font-mono text-surface-600">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-surface-100 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-surface-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security section */}
        <section className="py-24 border-t border-surface-800/50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-surface-50">
                Enterprise-grade security
              </h2>
              <p className="mt-3 text-surface-400 text-lg">
                Built for regulated environments from day one
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: "Zero Data Retention",
                  desc: "No code, no screenshots, no data stored on our servers. Everything runs in your environment.",
                },
                {
                  title: "Encrypted Sessions",
                  desc: "AES-256 encrypted cookies. HttpOnly, Secure, SameSite. No plaintext tokens ever.",
                },
                {
                  title: "Audit Logging",
                  desc: "Every action logged in structured JSON. ISO 27001 & SOC 2 Type II compatible.",
                },
                {
                  title: "On-Prem Ready",
                  desc: "Deploy in your own cloud or on-premise. GitHub Enterprise Server supported.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-surface-800 bg-surface-900/30 p-6"
                >
                  <h3 className="text-sm font-semibold text-surface-100 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-surface-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
