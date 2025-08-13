import { useEffect, useMemo, useRef, useState } from "react";

/** ——— Types ——— */
type Todo = {
  id: string | number;
  title: string;
  completed: boolean;
  createdAt?: string;
  updatedAt?: string;
  _optimistic?: boolean;
};

type Filter = "all" | "active" | "completed";

/** ——— API helpers (fetch) ——— */
const BASE = (import.meta.env.VITE_API_URL as string) ?? "/api";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return (await res.json()) as T;
}

const getTodos = () => api<Todo[]>("/todo");
const createTodo = (title: string, completed: boolean) =>
  api<Todo>("/todo/create", {
    method: "POST",
    body: JSON.stringify({ title, completed }),
  });
const updateTodo = (id: Todo["id"], data: Partial<Todo>) =>
  api<Todo>(`/todo/update/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
const deleteTodo = (id: Todo["id"]) =>
  api<{ ok: true }>(`/todo/delete/${id}`, { method: "DELETE" });

/** ——— Toast (minimal, no deps) ——— */
function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2500);
    return () => clearTimeout(t);
  }, [msg]);
  return {
    show: (m: string) => setMsg(m),
    node: msg ? (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-xl bg-black/80 text-white px-4 py-2 text-sm shadow-lg backdrop-blur">
        {msg}
      </div>
    ) : null,
  };
}

/** ——— Nice checkbox with Tailwind ——— */
function Check({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className={`h-5 w-5 grid place-items-center rounded border transition
        ${
          checked
            ? "bg-emerald-600 border-emerald-600"
            : "border-zinc-300 hover:border-zinc-400"
        }
        focus:outline-none focus:ring focus:ring-emerald-300`}
    >
      {checked ? (
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5 fill-none stroke-white stroke-[3]"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>
      ) : null}
    </button>
  );
}

/** ——— Single Todo row ——— */
function TodoRow({
  todo,
  onToggle,
  onDelete,
  onRename,
}: {
  todo: Todo;
  onToggle: (id: Todo["id"]) => void;
  onDelete: (id: Todo["id"]) => void;
  onRename: (id: Todo["id"], title: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const save = () => {
    const t = title.trim();
    if (!t || t === todo.title) return setEditing(false);
    onRename(todo.id, t);
    setEditing(false);
  };

  return (
    <li
      className={`group flex items-center gap-3 rounded-xl border p-3 transition
        ${todo._optimistic ? "opacity-60" : "opacity-100"}
        ${
          todo.completed
            ? "bg-emerald-50/40 border-emerald-200"
            : "bg-white border-zinc-200 hover:border-zinc-300"
        }`}
    >
      <Check checked={todo.completed} onChange={() => onToggle(todo.id)} />

      {!editing ? (
        <button
          className={`flex-1 text-left truncate transition
            ${todo.completed ? "line-through text-zinc-400" : "text-zinc-800"}
            group-hover:translate-x-[1px]`}
          onDoubleClick={() => setEditing(true)}
          title="Double-click to edit"
        >
          {todo.title}
        </button>
      ) : (
        <input
          ref={inputRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") {
              setTitle(todo.title);
              setEditing(false);
            }
          }}
          className="flex-1 rounded-lg border px-3 py-2 outline-none focus:ring"
        />
      )}

      <button
        onClick={() => setEditing((v) => !v)}
        className="hidden sm:inline rounded-lg border px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
      >
        {editing ? "Save" : "Edit"}
      </button>
      <button
        onClick={() => onDelete(todo.id)}
        className="rounded-lg border px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
      >
        Delete
      </button>
    </li>
  );
}

/** ——— App ——— */
export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [newTitle, setNewTitle] = useState("");

  const toast = useToast();

  useEffect(() => {
    (async () => {
      try {
        const data = await getTodos();
        console.log("🚀 ~ App ~ data:", data);
        // Optional: sort newest first
        setTodos(
          data.sort((a, b) => {
            const ca = a.createdAt ? +new Date(a.createdAt) : 0;
            const cb = b.createdAt ? +new Date(b.createdAt) : 0;
            return cb - ca;
          })
        );
      } catch (e: unknown) {
        const message =
          e && typeof e === "object" && "message" in e
            ? String((e as { message?: unknown }).message)
            : "Unknown error";
        toast.show(`Failed to load todos: ${message}`);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /** ——— Derived list ——— */
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return todos.filter((t) => {
      const match = !q || t.title.toLowerCase().includes(q);
      if (!match) return false;
      if (filter === "active") return !t.completed;
      if (filter === "completed") return t.completed;
      return true;
    });
  }, [todos, filter, query]);

  const stats = useMemo(() => {
    const total = todos.length;
    const done = todos.filter((t) => t.completed).length;
    return { total, done, left: total - done };
  }, [todos]);

  /** ——— Actions (optimistic) ——— */
  const addTodo = async () => {
    const title = newTitle.trim();
    if (!title) return;
    const temp: Todo = {
      id: `temp-${crypto.randomUUID()}`,
      title,
      completed: false,
      _optimistic: true,
      createdAt: new Date().toISOString(),
    };
    setSubmitting(true);
    setTodos((prev) => [temp, ...prev]);
    setNewTitle("");
    try {
      const saved = await createTodo(title, false);
      setTodos((prev) => prev.map((t) => (t.id === temp.id ? saved : t)));
      toast.show("Todo added");
    } catch (e: unknown) {
      setTodos((prev) => prev.filter((t) => t.id !== temp.id));
      toast.show(`Create failed: ${e instanceof Error ? e.message : "error"}`);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTodo = async (id: Todo["id"]) => {
    const current = todos.find((t) => t.id === id);
    if (!current) return;
    const nextCompleted = !current.completed;
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t))
    );
    try {
      await updateTodo(id, { completed: nextCompleted });
    } catch (e: unknown) {
      // rollback
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !nextCompleted } : t))
      );
      toast.show(`Update failed: ${e instanceof Error ? e.message : "error"}`);
    }
  };

  const renameTodo = async (id: Todo["id"], title: string) => {
    const prev = todos;
    setTodos((p) => p.map((t) => (t.id === id ? { ...t, title } : t)));
    try {
      await updateTodo(id, { title });
    } catch (e: unknown) {
      setTodos(prev); // rollback
      toast.show(`Rename failed: ${e instanceof Error ? e.message : "error"}`);
    }
  };

  const removeTodo = async (id: Todo["id"]) => {
    const prev = todos;
    setTodos((p) => p.filter((t) => t.id !== id));
    try {
      await deleteTodo(id);
      toast.show("Todo deleted");
    } catch (e: unknown) {
      setTodos(prev); // rollback
      toast.show(`Delete failed: ${e instanceof Error ? e.message : "error"}`);
    }
  };

  const clearCompleted = async () => {
    const toDelete = todos.filter((t) => t.completed);
    if (!toDelete.length) return;
    const prev = todos;
    setTodos((p) => p.filter((t) => !t.completed));
    try {
      await Promise.allSettled(toDelete.map((t) => deleteTodo(t.id)));
      toast.show("Cleared completed");
    } catch {
      setTodos(prev);
      toast.show("Some deletes failed");
    }
  };

  /** ——— UI ——— */
  return (
    <div className="min-h-dvh bg-gradient-to-br from-zinc-100 via-white to-emerald-50 text-zinc-800">
      <div className="mx-auto max-w-2xl px-4 py-12">
        {/* Header */}
        <header className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-semibold tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-emerald-400">
              Todos
            </span>
          </h1>
          <div className="rounded-full bg-white/70 px-3 py-1 text-xs shadow">
            {stats.done}/{stats.total} done
          </div>
        </header>

        {/* Composer */}
        <div className="mb-4 rounded-2xl border bg-white/80 p-3 shadow-sm backdrop-blur">
          <div className="flex gap-2">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
              placeholder="Add a new task and press Enter…"
              className="flex-1 rounded-xl border px-4 py-3 outline-none focus:ring"
              disabled={submitting}
            />
            <button
              onClick={addTodo}
              disabled={submitting || !newTitle.trim()}
              className="rounded-xl bg-emerald-600 px-4 py-3 text-white shadow hover:brightness-110 disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            {(["all", "active", "completed"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-3 py-1.5 text-sm capitalize transition
                  ${
                    filter === f
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white border-zinc-200 hover:border-zinc-300"
                  }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="w-full sm:w-64 rounded-xl border px-3 py-2 outline-none focus:ring"
            />
            <button
              onClick={clearCompleted}
              className="rounded-xl border px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
            >
              Clear completed
            </button>
          </div>
        </div>

        {/* List / Empty / Loading */}
        <section className="rounded-2xl border bg-white/80 p-4 shadow-sm backdrop-blur">
          {loading ? (
            <ul className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <li
                  key={i}
                  className="h-12 animate-pulse rounded-xl bg-zinc-200/60"
                />
              ))}
            </ul>
          ) : visible.length ? (
            <ul className="space-y-3">
              {visible.map((t) => (
                <TodoRow
                  key={t.id}
                  todo={t}
                  onToggle={toggleTodo}
                  onDelete={removeTodo}
                  onRename={renameTodo}
                />
              ))}
            </ul>
          ) : (
            <div className="grid place-items-center py-10 text-center text-zinc-500">
              <svg
                viewBox="0 0 24 24"
                className="mb-3 h-8 w-8 stroke-current opacity-60"
              >
                <path d="M4 7h16M4 12h16M4 17h10" fill="none" strokeWidth="2" />
              </svg>
              <p className="mb-1 font-medium">Nothing here yet</p>
              <p className="text-sm">Add your first task to get started.</p>
            </div>
          )}
        </section>

        {/* Footer stats */}
        <footer className="mt-6 text-center text-sm text-zinc-500">
          {stats.left} left • {stats.done} completed • {stats.total} total
        </footer>
      </div>

      {/* Toast */}
      {toast.node}
    </div>
  );
}
