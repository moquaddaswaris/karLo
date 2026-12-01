import { useEffect, useId, useRef, useState } from "react";

function TodoItem({
  item,
  index,
  viewMode,
  onToggle,
  onUpdate,
  onArchive,
  onUnarchive,
  onTrash,
  onRestore,
  onDeleteForever,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(item.todo);

  const checkboxId = useId();
  const editInputId = useId();
  const editInputRef = useRef(null);
  const editButtonRef = useRef(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [isEditing]);

  const startEditing = () => {
    setDraft(item.todo);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraft(item.todo);
    setIsEditing(false);
    requestAnimationFrame(() => {
      editButtonRef.current?.focus();
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      cancelEditing();
      return;
    }
    if (trimmed !== item.todo) {
      onUpdate(item.id, trimmed);
    }
    setIsEditing(false);
    requestAnimationFrame(() => {
      editButtonRef.current?.focus();
    });
  };

  const handleEditKeyDown = (e) => {
    if (e.key === "Escape" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      cancelEditing();
    }
  };

  if (isEditing) {
    return (
      <li className="glass-row rounded-2xl px-3 py-2">
        <form onSubmit={handleSave} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <span
            className="min-w-6 text-right text-xs font-medium tabular-nums select-none"
            style={{ color: "var(--text-muted)" }}
            aria-hidden="true"
          >
            {index + 1}.
          </span>
          <label htmlFor={editInputId} className="visually-hidden">
            Edit task {item.todo}
          </label>
          <input
            ref={editInputRef}
            id={editInputId}
            name="editTodo"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleEditKeyDown}
            enterKeyHint="done"
            className="glass-input min-h-10 min-w-0 flex-1 rounded-xl px-3 py-1.5 text-sm"
          />
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="submit"
              className="min-h-10 rounded-xl px-3.5 text-xs font-medium cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-contrast)",
              }}
            >
              Save
            </button>
            <button
              type="button"
              onClick={cancelEditing}
              className="glass-pill min-h-10 rounded-xl px-3 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80"
              style={{ color: "var(--text-secondary)" }}
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="glass-row group flex items-center justify-between gap-2 rounded-2xl px-2.5 sm:px-3 py-1.5">
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <span
          className="min-w-6 shrink-0 text-right text-xs font-medium tabular-nums select-none"
          style={{ color: "var(--text-muted)" }}
          aria-hidden="true"
        >
          {index + 1}.
        </span>

        {viewMode === "trash" ? (
          <span
            className="flex min-h-11 flex-1 items-center py-2 text-[0.95rem] leading-snug break-words"
            style={{
              color: "var(--text-secondary)",
              textDecoration: item.isCompleted ? "line-through" : "none",
            }}
          >
            {item.todo}
          </span>
        ) : (
          <>
            <input
              id={checkboxId}
              type="checkbox"
              checked={item.isCompleted}
              onChange={() => onToggle(item.id)}
              className="task-checkbox"
            />
            <label
              htmlFor={checkboxId}
              className="flex min-h-11 flex-1 cursor-pointer items-center py-2 text-[0.95rem] leading-snug break-words select-none transition-opacity"
              style={{
                color: item.isCompleted ? "var(--text-muted)" : "var(--text-primary)",
                textDecoration: item.isCompleted ? "line-through" : "none",
                opacity: item.isCompleted ? 0.72 : 1,
              }}
            >
              {item.todo}
            </label>
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        {viewMode === "trash" ? (
          <>
            <button
              type="button"
              onClick={() => onRestore(item.id)}
              aria-label={`Restore "${item.todo}"`}
              className="icon-btn inline-flex min-h-9 min-w-9 sm:min-h-10 sm:min-w-10 items-center justify-center rounded-xl cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => onDeleteForever(item.id)}
              aria-label={`Delete "${item.todo}" forever`}
              className="icon-btn-danger inline-flex min-h-9 min-w-9 sm:min-h-10 sm:min-w-10 items-center justify-center rounded-xl cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </>
        ) : (
          <>
            {viewMode !== "archive" && (
              <button
                ref={editButtonRef}
                type="button"
                onClick={startEditing}
                aria-label={`Edit "${item.todo}"`}
                className="icon-btn inline-flex min-h-9 min-w-9 sm:min-h-10 sm:min-w-10 items-center justify-center rounded-xl cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20h9" />
                  <path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />
                </svg>
              </button>
            )}

            {viewMode === "archive" ? (
              <button
                type="button"
                onClick={() => onUnarchive(item.id)}
                aria-label={`Unarchive "${item.todo}"`}
                className="icon-btn inline-flex min-h-9 min-w-9 sm:min-h-10 sm:min-w-10 items-center justify-center rounded-xl cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="5" x="2" y="3" rx="1" />
                  <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
                  <path d="m9.5 14 2.5-2.5 2.5 2.5" />
                  <path d="M12 11.5v5.5" />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onArchive(item.id)}
                aria-label={`Archive "${item.todo}"`}
                className="icon-btn inline-flex min-h-9 min-w-9 sm:min-h-10 sm:min-w-10 items-center justify-center rounded-xl cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-4"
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
              </button>
            )}

            <button
              type="button"
              onClick={() => onTrash(item.id)}
              aria-label={`Move "${item.todo}" to trash`}
              className="icon-btn-danger inline-flex min-h-9 min-w-9 sm:min-h-10 sm:min-w-10 items-center justify-center rounded-xl cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-4"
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
            </button>
          </>
        )}
      </div>
    </li>
  );
}

export default TodoItem;
