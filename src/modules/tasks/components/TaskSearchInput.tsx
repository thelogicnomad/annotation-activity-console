import React from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setFilters } from "../store/tasksSlice";
import { selectFilters } from "../store/tasksSelectors";

export function TaskSearchInput() {
  const dispatch = useAppDispatch();
  const { search } = useAppSelector(selectFilters);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setFilters({ search: e.target.value }));
  };

  return (
    <div className="relative w-full md:w-64">
      <input
        type="text"
        className="w-full bg-slate-900 border border-slate-800 text-slate-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
        placeholder="Search tasks..."
        value={search}
        onChange={handleChange}
        id="task-search-input"
      />
    </div>
  );
}
