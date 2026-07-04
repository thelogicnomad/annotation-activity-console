import React from "react";
import { TaskSearchInput } from "./TaskSearchInput";
import { TaskTypeFilter } from "./TaskTypeFilter";
import { TaskStatusFilter } from "./TaskStatusFilter";
import { TaskSortControl } from "./TaskSortControl";

export function TaskFilterBar() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 w-full" id="task-filter-bar">
      <div className="flex flex-wrap items-center gap-3">
        <TaskSearchInput />
        <TaskTypeFilter />
        <TaskStatusFilter />
      </div>
      <TaskSortControl />
    </div>
  );
}
