import { useId } from "react";

function Header({
  theme,
  onToggleTheme,
  searchQuery,
  onSearchChange,
  onToggleSidebar,
  isSidebarExpanded,
}) {
  const searchInputId = useId();
  const isDark = theme === "dark";

  return (
    <header className="glass-header sticky top-0 z-20 w-full px-3 sm:px-5 py-2.5">
      <div className="mx-auto flex max-w-6xl flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4">
        {/* Left: Hamburger + Brand */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation menu"
            aria-expanded={isSidebarExpanded}
            className="icon-btn inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl cursor-pointer"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          </button>

          <div className="flex items-center gap-2.5 pr-2">
            <span
              className="glass-pill inline-flex size-8 items-center justify-center rounded-xl"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ color: "var(--accent)" }}
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <span className="text-lg font-semibold tracking-tight">KarLo</span>
          </div>
        </div>

        {/* Search (full row on narrow screens, inline on sm+) */}
        <search className="order-last basis-full sm:order-none sm:basis-auto sm:flex-1 sm:max-w-md">
          <label htmlFor={searchInputId} className="visually-hidden">
            Search tasks
          </label>
          <div className="relative flex items-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3.5 size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: "var(--text-muted)" }}
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id={searchInputId}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search"
              autoComplete="off"
              className="glass-input min-h-11 w-full rounded-2xl pl-10 pr-4 py-2 text-sm"
            />
          </div>
        </search>

        {/* Right: Theme toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="glass-pill inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl cursor-pointer transition-opacity hover:opacity-85"
          >
            {isDark ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
