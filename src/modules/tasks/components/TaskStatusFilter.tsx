import React from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setFilters } from "../store/tasksSlice";
import { selectFilters } from "../store/tasksSelectors";
import { TaskStatus } from "../types/Task";

export function TaskStatusFilter() {
  const dispatch = useAppDispatch();
  const { status } = useAppSelector(selectFilters);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(setFilters({ status: e.target.value as TaskStatus | "" }));
  };

  return (
    <div className="relative">
      <select
        value={status}
        onChange={handleChange}
        className="w-full bg-slate-900 border border-slate-800 text-slate-100 rounded px-3 py-2 pr-8 text-sm focus:outline-none focus:border-blue-500 cursor-pointer appearance-none min-w-[140px]"
        id="task-status-filter"
      >
        <option value="">All Statuses</option>
        <option value="todo">Todo</option>
        <option value="in_progress">In Progress</option>
        <option value="qa">QA</option>
        <option value="blocked">Blocked</option>
        <option value="done">Done</option>
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[8px] opacity-60">
        ▼
      </div>
    </div>
  );
}
