import React from "react";
import { useAppSelector } from "@/store/hooks";
import { selectSelectedTask, selectSelectedTaskEvents } from "../store/tasksSelectors";
import { TaskStatusBadge } from "./TaskStatusBadge";
import { StreamedSummaryPanel } from "@/modules/summary/components/StreamedSummaryPanel";

export function TaskDetailPanel() {
  const task = useAppSelector(selectSelectedTask);
  const events = useAppSelector(selectSelectedTaskEvents);

  if (!task) {
    return (
      <div
        className="flex flex-col items-center justify-center flex-1 text-slate-400 text-center p-6"
        id="task-detail-panel-empty"
      >
        <h3 className="font-semibold text-lg text-slate-200">No Task Selected</h3>
        <p className="text-sm mt-2 max-w-[240px]">
          Select a task from the list to view its properties, history, and AI summary stream.
        </p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-5 flex-1 min-h-0"
      id="task-detail-panel"
    >
      <div className="border-b border-slate-800 pb-4">
        <div className="flex justify-between items-start gap-2">
          <h2 className="text-lg font-bold text-slate-50">{task.title}</h2>
          <span
            className="text-[11px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-300 font-semibold"
          >
            {task.id}
          </span>
        </div>
        {task.isPlaceholder && (
          <div
            className="mt-3 p-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded"
            id="task-detail-placeholder-warning"
          >
            ⚠️ Created from live event. Server details pending sync.
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 py-1 text-sm">
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Status</span>
          <span className="font-semibold">
            <TaskStatusBadge status={task.status} />
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Type</span>
          <span className="font-semibold capitalize bg-slate-800 px-2 py-0.5 rounded text-xs text-slate-300">
            {task.type}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Assignee</span>
          <span className="font-semibold text-slate-100">
            {task.assignee ? task.assignee.name : "Unassigned"}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Annotations</span>
          <span className="font-semibold text-slate-100">{task.annotationCount}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Last Sync</span>
          <span className="font-semibold text-slate-300 text-xs">
            {new Date(task.updatedAt).toLocaleString()}
          </span>
        </div>

        {Object.keys(task.meta).length > 0 && (
          <div className="mt-2 border-t border-slate-800 pt-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Metadata Details
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/40 p-2.5 rounded border border-slate-900">
              {Object.entries(task.meta).map(([key, val]) => (
                <React.Fragment key={key}>
                  <span className="text-slate-400">{key}:</span>
                  <span className="font-medium text-slate-100 text-right">{String(val)}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">WS Event History</div>
        <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto border border-slate-900 rounded p-2 bg-slate-950/20">
          {events.length === 0 ? (
            <span className="text-slate-500 text-xs italic text-center py-6 w-full block">
              No session events received for this task.
            </span>
          ) : (
            [...events].reverse().map((ev) => (
              <div className="flex flex-col text-xs p-2 rounded bg-slate-900/60 border-l-2 border-blue-500 gap-1" key={ev.id}>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span className="font-semibold uppercase">{ev.type.replace("task.", "").replace("annotation.", "")}</span>
                  <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="text-slate-200">{ev.detail}</div>
              </div>
            ))
          )}
        </div>
      </div>

      <StreamedSummaryPanel taskId={task.id} />
    </div>
  );
}
