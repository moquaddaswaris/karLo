import { useEffect, useRef } from "react";

const NAV_ITEMS = [
  {
    id: "tasks",
    label: "Tasks",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    id: "completed",
    label: "Completed",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    id: "archive",
    label: "Archive",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="20" height="5" x="2" y="3" rx="1" />
        <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
        <path d="M10 12h4" />
      </svg>
    ),
  },
  {
    id: "trash",
    label: "Trash",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 6h18" />
        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      </svg>
    ),
  },
];

function SidebarLinks({ activeView, counts, collapsed, onSelect }) {
  return (
    <ul role="list" className="flex flex-col gap-1 list-none p-0 m-0">
      {NAV_ITEMS.map((item) => {
        const isCurrent = activeView === item.id;
        const count = counts[item.id] ?? 0;

        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={isCurrent ? "page" : undefined}
              aria-label={collapsed ? `${item.label} (${count})` : undefined}
              className={`sidebar-item flex items-center min-h-12 cursor-pointer text-sm ${
                collapsed
                  ? "w-14 justify-center rounded-r-full pr-1"
                  : "w-full justify-between rounded-r-full pl-5 pr-4 gap-3"
              }`}
            >
              <span className="flex items-center gap-4 min-w-0">
                {item.icon}
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed && count > 0 && (
                <span
                  className="text-xs font-medium tabular-nums"
                  style={{ color: "var(--text-muted)" }}
                >
                  {count}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Sidebar({
  activeView,
  counts,
  isCollapsed,
  isMobileOpen,
  onSelectView,
  onCloseMobile,
}) {
  const drawerRef = useRef(null);
  const sheetRef = useRef(null);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    if (isMobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isMobileOpen && dialog.open) {
      dialog.close();
    }
  }, [isMobileOpen]);

  const handleSelectFromDrawer = (viewId) => {
    onSelectView(viewId);
    onCloseMobile();
  };

  const handleBackdropClick = (e) => {
    if (sheetRef.current && !sheetRef.current.contains(e.target)) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Desktop persistent / collapsible sidebar */}
      <aside
        aria-label="Sidebar"
        className={`hidden md:block shrink-0 pt-4 transition-[width] duration-200 ${
          isCollapsed ? "w-16" : "w-60"
        }`}
      >
        <nav aria-label="Task views">
          <SidebarLinks
            activeView={activeView}
            counts={counts}
            collapsed={isCollapsed}
            onSelect={onSelectView}
          />
        </nav>
      </aside>

      {/* Mobile modal navigation drawer */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Navigation menu"
        onCancel={(e) => {
          e.preventDefault();
          onCloseMobile();
        }}
        onClick={handleBackdropClick}
        className="nav-drawer md:hidden"
      >
        <div
          ref={sheetRef}
          className="nav-drawer-sheet flex flex-col py-4 pr-3"
        >
          <div className="flex items-center justify-between pl-5 pr-2 pb-4">
            <div className="flex items-center gap-2.5">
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

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              autoFocus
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
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile task views">
            <SidebarLinks
              activeView={activeView}
              counts={counts}
              collapsed={false}
              onSelect={handleSelectFromDrawer}
            />
          </nav>
        </div>
      </dialog>
    </>
  );
}

export default Sidebar;
