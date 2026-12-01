import { useEffect, useMemo, useRef, useState } from "react";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import TodoItem from "./components/TodoItem";

const STORAGE_KEY = "karlo-todos";
const LEGACY_STORAGE_KEY = "todos";
const THEME_KEY = "karlo-theme";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "completed", label: "Completed" },
];

const VIEW_TITLES = {
  tasks: "Tasks",
  completed: "Completed",
  archive: "Archive",
  trash: "Trash",
};

function createTodoId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadTodos() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          (typeof item.id === "string" || typeof item.id === "number") &&
          typeof item.todo === "string" &&
          typeof item.isCompleted === "boolean"
      )
      .map((item) => ({
        id: item.id,
        todo: item.todo,
        isCompleted: item.isCompleted,
        isArchived: Boolean(item.isArchived),
        isTrashed: Boolean(item.isTrashed),
      }));
  } catch {
    return [];
  }
}

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage errors
  }
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [todoText, setTodoText] = useState("");
  const [activeView, setActiveView] = useState("tasks");
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputError, setInputError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [theme, setTheme] = useState(loadInitialTheme);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const inputRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Ignore storage quota errors
    }
  }, [todos]);

  const counts = useMemo(() => {
    const regular = todos.filter((t) => !t.isArchived && !t.isTrashed);
    const completed = regular.filter((t) => t.isCompleted);
    const archive = todos.filter((t) => t.isArchived && !t.isTrashed);
    const trash = todos.filter((t) => t.isTrashed);
    return {
      tasks: regular.length,
      completed: completed.length,
      archive: archive.length,
      trash: trash.length,
      activeInTasks: regular.length - completed.length,
    };
  }, [todos]);

  const visibleTodos = useMemo(() => {
    let list;
    if (activeView === "completed") {
      list = todos.filter((t) => t.isCompleted && !t.isArchived && !t.isTrashed);
    } else if (activeView === "archive") {
      list = todos.filter((t) => t.isArchived && !t.isTrashed);
    } else if (activeView === "trash") {
      list = todos.filter((t) => t.isTrashed);
    } else {
      const regular = todos.filter((t) => !t.isArchived && !t.isTrashed);
      if (filter === "active") list = regular.filter((t) => !t.isCompleted);
      else if (filter === "completed") list = regular.filter((t) => t.isCompleted);
      else list = regular;
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((t) => t.todo.toLowerCase().includes(q));
  }, [todos, activeView, filter, searchQuery]);

  const announce = (message) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(message));
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleToggleSidebar = () => {
    if (window.matchMedia("(min-width: 768px)").matches) {
      setIsSidebarCollapsed((prev) => !prev);
    } else {
      setIsMobileDrawerOpen((prev) => !prev);
    }
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const trimmed = todoText.trim();
    if (!trimmed) {
      setInputError("Enter a task before adding.");
      inputRef.current?.focus();
      return;
    }

    setTodos((prev) => [
      {
        id: createTodoId(),
        todo: trimmed,
        isCompleted: false,
        isArchived: false,
        isTrashed: false,
      },
      ...prev,
    ]);
    setTodoText("");
    setInputError("");
    if (filter === "completed") {
      setFilter("all");
    }
    announce(`Added task: ${trimmed}`);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setTodoText(value);
    if (inputError && value.trim()) {
      setInputError("");
    }
  };

  const handleToggleTodo = (id) => {
    setTodos((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
      )
    );
  };

  const handleUpdateTodo = (id, updatedText) => {
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, todo: updatedText } : item))
    );
    announce(`Updated task: ${updatedText}`);
  };

  const handleArchiveTodo = (id) => {
    const target = todos.find((item) => item.id === id);
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isArchived: true } : item))
    );
    if (target) announce(`Archived task: ${target.todo}`);
  };

  const handleUnarchiveTodo = (id) => {
    const target = todos.find((item) => item.id === id);
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isArchived: false } : item))
    );
    if (target) announce(`Unarchived task: ${target.todo}`);
  };

  const handleTrashTodo = (id) => {
    const target = todos.find((item) => item.id === id);
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isTrashed: true } : item))
    );
    if (target) announce(`Moved to trash: ${target.todo}`);
  };

  const handleRestoreTodo = (id) => {
    const target = todos.find((item) => item.id === id);
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isTrashed: false } : item))
    );
    if (target) announce(`Restored task: ${target.todo}`);
  };

  const handleDeleteForever = (id) => {
    const target = todos.find((item) => item.id === id);
    setTodos((prev) => prev.filter((item) => item.id !== id));
    if (target) announce(`Deleted forever: ${target.todo}`);
  };

  const handleClearCompleted = () => {
    if (counts.completed === 0) return;
    setTodos((prev) =>
      prev.map((item) =>
        !item.isArchived && !item.isTrashed && item.isCompleted
          ? { ...item, isTrashed: true }
          : item
      )
    );
    announce(`Moved ${counts.completed} completed tasks to trash`);
  };

  const handleEmptyTrash = () => {
    if (counts.trash === 0) return;
    setTodos((prev) => prev.filter((item) => !item.isTrashed));
    announce("Emptied trash");
  };

  const getEmptyMessage = () => {
    if (searchQuery.trim()) return "No matching tasks found.";
    if (activeView === "completed") return "No completed tasks yet.";
    if (activeView === "archive") return "Archive is empty.";
    if (activeView === "trash") return "Trash is empty.";
    if (filter === "active") return "Nothing active — all tasks are complete.";
    if (filter === "completed") return "No completed tasks yet.";
    return "Your list is empty. Add a task above.";
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onToggleSidebar={handleToggleSidebar}
        isSidebarExpanded={!isSidebarCollapsed || isMobileDrawerOpen}
      />

      <div className="flex flex-1 w-full">
        <Sidebar
          activeView={activeView}
          counts={counts}
          isCollapsed={isSidebarCollapsed}
          isMobileOpen={isMobileDrawerOpen}
          onSelectView={setActiveView}
          onCloseMobile={() => setIsMobileDrawerOpen(false)}
        />

        <main className="flex-1 min-w-0 px-3 sm:px-6 lg:px-10 py-5 sm:py-8 flex flex-col items-center">
          <section
            aria-labelledby="tasks-heading"
            className="glass-panel w-full max-w-xl rounded-3xl p-4 sm:p-7"
          >
            <div className="flex items-baseline justify-between gap-4 mb-5">
              <h1 id="tasks-heading" className="text-xl font-semibold tracking-tight">
                {VIEW_TITLES[activeView]}
              </h1>
              {activeView === "tasks" && counts.tasks > 0 && (
                <span
                  className="text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {counts.activeInTasks === 0
                    ? "All caught up"
                    : `${counts.activeInTasks} ${counts.activeInTasks === 1 ? "task" : "tasks"} left`}
                </span>
              )}
              {activeView === "trash" && counts.trash > 0 && (
                <button
                  type="button"
                  onClick={handleEmptyTrash}
                  className="min-h-9 rounded-xl px-2.5 text-xs font-medium cursor-pointer hover:underline"
                  style={{ color: "var(--danger)" }}
                >
                  Empty trash
                </button>
              )}
              {activeView === "completed" && counts.completed > 0 && (
                <button
                  type="button"
                  onClick={handleClearCompleted}
                  className="min-h-9 rounded-xl px-2.5 text-xs font-medium cursor-pointer hover:underline"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Clear completed
                </button>
              )}
            </div>

            {activeView === "tasks" && (
              <form
                onSubmit={handleAddSubmit}
                noValidate
                aria-labelledby="add-task-label"
                className="mb-5"
              >
                <label
                  id="add-task-label"
                  htmlFor="new-todo-input"
                  className="visually-hidden"
                >
                  Add a new task
                </label>

                <div className="flex items-stretch gap-2">
                  <input
                    ref={inputRef}
                    id="new-todo-input"
                    name="todo"
                    type="text"
                    value={todoText}
                    onChange={handleInputChange}
                    placeholder="Add a task..."
                    enterKeyHint="done"
                    autoComplete="off"
                    aria-invalid={inputError ? "true" : undefined}
                    aria-describedby={inputError ? "todo-input-error" : undefined}
                    className="glass-input min-h-12 min-w-0 flex-1 rounded-2xl px-4 py-2.5 text-base"
                  />
                  <button
                    type="submit"
                    className="min-h-12 shrink-0 rounded-2xl px-4 sm:px-5 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: "var(--accent)",
                      color: "var(--accent-contrast)",
                    }}
                  >
                    Add
                  </button>
                </div>

                {inputError && (
                  <p
                    id="todo-input-error"
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 px-1 text-xs font-medium"
                    style={{ color: "var(--danger)" }}
                  >
                    <span aria-hidden="true">!</span>
                    <span>{inputError}</span>
                  </p>
                )}
              </form>
            )}

            {activeView === "tasks" && counts.tasks > 0 && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label="Filter tasks"
                  className="glass-pill inline-flex rounded-2xl p-1 gap-1"
                >
                  {FILTERS.map((item) => {
                    const active = filter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setFilter(item.id)}
                        className="min-h-9 rounded-xl px-3 sm:px-3.5 text-xs font-medium cursor-pointer transition-colors"
                        style={{
                          backgroundColor: active
                            ? "var(--glass-surface-strong)"
                            : "transparent",
                          color: active
                            ? "var(--text-primary)"
                            : "var(--text-secondary)",
                          boxShadow: active
                            ? "0 1px 3px rgba(15, 23, 42, 0.08)"
                            : "none",
                        }}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {counts.completed > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    className="min-h-9 rounded-xl px-3 text-xs font-medium cursor-pointer transition-colors hover:underline"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Clear completed
                  </button>
                )}
              </div>
            )}

            {visibleTodos.length === 0 ? (
              <p
                className="py-10 text-center text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                {getEmptyMessage()}
              </p>
            ) : (
              <ol role="list" className="flex flex-col gap-1.5 list-none p-0 m-0">
                {visibleTodos.map((item, idx) => (
                  <TodoItem
                    key={item.id}
                    item={item}
                    index={idx}
                    viewMode={activeView}
                    onToggle={handleToggleTodo}
                    onUpdate={handleUpdateTodo}
                    onArchive={handleArchiveTodo}
                    onUnarchive={handleUnarchiveTodo}
                    onTrash={handleTrashTodo}
                    onRestore={handleRestoreTodo}
                    onDeleteForever={handleDeleteForever}
                  />
                ))}
              </ol>
            )}
          </section>

          <Footer totalCount={counts.tasks} />
        </main>
      </div>

      <div role="status" aria-live="polite" className="visually-hidden">
        {announcement}
      </div>
    </div>
  );
}

export default App;
