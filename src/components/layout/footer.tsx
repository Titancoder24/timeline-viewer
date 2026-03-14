export function Footer() {
  return (
    <footer className="border-t border-surface-800/50 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-surface-500">
            <div className="w-5 h-5 rounded bg-brand-600/30 flex items-center justify-center">
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                className="text-brand-400"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            Timeline Viewer
          </div>
          <div className="flex items-center gap-6 text-xs text-surface-600">
            <span>Your code never leaves your environment</span>
            <span className="hidden sm:inline">|</span>
            <span>SOC 2 / ISO 27001 ready</span>
            <span className="hidden sm:inline">|</span>
            <span>Zero data retention</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
