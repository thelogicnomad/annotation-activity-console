import React from "react";

export function TaskListEmptyState() {
  return (
    <div
      className="flex flex-col items-center justify-center p-16 text-center text-slate-400 gap-2"
      id="task-list-empty-state"
    >
      <h3 className="text-slate-100 font-semibold text-lg">No Tasks Found</h3>
      <p className="text-sm">
        No tasks match the active filters or search criteria.
      </p>
    </div>
  );
}
