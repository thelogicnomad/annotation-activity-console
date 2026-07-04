import React from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectSortedTasks, selectSelectedTaskId } from "../store/tasksSelectors";
import { setSelectedTaskId } from "../store/tasksSlice";
import { TaskRow } from "./TaskRow";
import { TaskListSkeleton } from "./TaskListSkeleton";
import { TaskListErrorState } from "./TaskListErrorState";
import { TaskListEmptyState } from "./TaskListEmptyState";
import { TaskPagination } from "./TaskPagination";

interface TaskTableProps {
  loading: boolean;
  error: string | null;
  onChangePage: (page: number) => void;
  onRetry: () => void;
}

export function TaskTable({ loading, error, onChangePage, onRetry }: TaskTableProps) {
  const dispatch = useAppDispatch();
  const tasks = useAppSelector(selectSortedTasks);
  const selectedId = useAppSelector(selectSelectedTaskId);

  const handleSelectTask = (id: string) => {
    dispatch(setSelectedTaskId(id === selectedId ? null : id));
  };

  if (loading && tasks.length === 0) {
    return <TaskListSkeleton />;
  }

  if (error && tasks.length === 0) {
    return <TaskListErrorState message={error} onRetry={onRetry} />;
  }

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0" id="task-table-wrapper">
      {error && (
        <div
          className="text-rose-400 bg-rose-500/10 border border-rose-500/20 px-4 py-2 rounded text-sm"
          id="task-table-stale-error-alert"
        >
          ⚠️ Sync failed: {error}. Showing cached offline version.
        </div>
      )}
      <div className="overflow-y-auto border border-slate-800 rounded-lg bg-slate-950/20">
        {tasks.length === 0 ? (
          <TaskListEmptyState />
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-slate-900 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider w-[80px]">ID</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Title</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Assignee</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center w-[120px]">Annotations</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Updated At</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  isSelected={task.id === selectedId}
                  onSelect={handleSelectTask}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>
      <TaskPagination onChangePage={onChangePage} />
    </div>
  );
}
