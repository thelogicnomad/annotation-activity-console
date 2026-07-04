"use client";

import React from "react";
import { useTaskFeed } from "../modules/tasks/hooks/useTaskFeed";
import { useTaskListQuery } from "../modules/tasks/hooks/useTaskListQuery";
import { ConnectionStatusBadge } from "../modules/tasks/components/ConnectionStatusBadge";
import { StaleDataBanner } from "../modules/tasks/components/StaleDataBanner";
import { TaskFilterBar } from "../modules/tasks/components/TaskFilterBar";
import { TaskTable } from "../modules/tasks/components/TaskTable";
import { TaskDetailPanel } from "../modules/tasks/components/TaskDetailPanel";
import { TaskTicker } from "../modules/ticker/components/TaskTicker";

export default function DashboardPage() {
  // 1. Initialize WebSocket connection feed (reconnects with backoff)
  useTaskFeed();

  // 2. Fetch page tasks (localforage hydration -> network validation -> re-cache)
  const { loading, error, changePage, retry } = useTaskListQuery();

  const apiBase = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

  return (
    <div className="flex flex-col min-h-screen p-6 bg-slate-950 text-slate-50 gap-6" id="predusk-dashboard">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 bg-slate-900 border border-slate-800 rounded-xl gap-4">
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Operations Control Feed</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time telemetry, annotation queues, and streamed AI logs.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <StaleDataBanner />
          <ConnectionStatusBadge />
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        <section className="lg:col-span-2 flex flex-col bg-slate-900 border border-slate-800 rounded-xl p-5 gap-5 min-h-0">
          <TaskFilterBar />
          <TaskTable
            loading={loading}
            error={error}
            onChangePage={changePage}
            onRetry={retry}
          />
        </section>

        <aside className="flex flex-col bg-slate-900 border border-slate-800 rounded-xl p-5 gap-5 min-h-0 overflow-y-auto">
          <div className="bg-slate-950/40 p-4 border border-slate-800 rounded-lg flex flex-col gap-3">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Refetched Selection Ticker</div>
            <TaskTicker apiBase={apiBase} />
          </div>
          <TaskDetailPanel />
        </aside>
      </main>
    </div>
  );
}
