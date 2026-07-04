import React, { useEffect, useState } from "react";

type Task = { id: string; title: string; updatedAt: number };

export function TaskTicker({ apiBase }: { apiBase: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [tick, setTick] = useState(0);

  // (A) clock for "x seconds ago" (fixed stale closure by using functional update state setter)
  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // (B) refetch whenever selection changes
  useEffect(() => {
    if (!selectedId) return;

    const abortController = new AbortController();

    fetch(`${apiBase}/api/tasks/${selectedId}`, {
      signal: abortController.signal,
    })
      .then((r) => {
        if (!r.ok) {
          throw new Error("Task not found");
        }
        return r.json() as Promise<Task>;
      })
      .then((t) => {
        setTasks((prev) => {
          const index = prev.findIndex((x) => x.id === t.id);
          if (index >= 0) {
            const copy = [...prev];
            copy[index] = t;
            return copy;
          }
          return [...prev, t];
        });
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name !== "AbortError") {
          console.error("Ticker fetch failure:", err);
        }
      });

    return () => {
      abortController.abort();
    };
  }, [selectedId, apiBase]);

  // (C) newest first (fixed render-phase in-place state mutation by cloning tasks array before sorting)
  const sorted = [...tasks].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <ul className="list-none p-0 flex flex-col gap-1.5 max-h-[140px] overflow-y-auto">
      {sorted.map((t) => (
        <li
          key={t.id}
          onClick={() => setSelectedId(t.id)}
          className={`cursor-pointer px-3 py-1.5 rounded flex justify-between items-center transition-colors text-xs ${
            selectedId === t.id
              ? "bg-slate-800 border border-slate-700 text-slate-100"
              : "bg-slate-900/50 hover:bg-slate-800/40 text-slate-300 border border-transparent"
          }`}
        >
          <span className="font-medium">{t.title}</span>
          <span className="text-[10px] text-slate-500">
            updated {Math.max(0, Math.floor((Date.now() - t.updatedAt) / 1000))}s ago
          </span>
        </li>
      ))}
    </ul>
  );
}
