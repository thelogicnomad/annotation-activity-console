import React from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setFilters } from "../store/tasksSlice";
import { selectFilters } from "../store/tasksSelectors";
import { TaskType } from "../types/Task";

export function TaskTypeFilter() {
  const dispatch = useAppDispatch();
  const { type } = useAppSelector(selectFilters);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(setFilters({ type: e.target.value as TaskType | "" }));
  };

  return (
    <div className="relative">
      <select
        value={type}
        onChange={handleChange}
        className="w-full bg-slate-900 border border-slate-800 text-slate-100 rounded px-3 py-2 pr-8 text-sm focus:outline-none focus:border-blue-500 cursor-pointer appearance-none min-w-[140px]"
        id="task-type-filter"
      >
        <option value="">All Types</option>
        <option value="image">Image</option>
        <option value="audio">Audio</option>
        <option value="text">Text</option>
        <option value="unknown">Unknown</option>
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[8px] opacity-60">
        ▼
      </div>
    </div>
  );
}
