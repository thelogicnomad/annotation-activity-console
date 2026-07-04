import React from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setFilters } from "../store/tasksSlice";
import { selectFilters } from "../store/tasksSelectors";

export function TaskSortControl() {
  const dispatch = useAppDispatch();
  const { sortBy, sortOrder } = useAppSelector(selectFilters);

  const handleFieldChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(
      setFilters({
        sortBy: e.target.value as "updatedAt" | "annotationCount" | "title",
      })
    );
  };

  const toggleOrder = () => {
    dispatch(setFilters({ sortOrder: sortOrder === "asc" ? "desc" : "asc" }));
  };

  return (
    <div className="flex items-center gap-2" id="task-sort-control">
      <div className="relative">
        <select
          value={sortBy}
          onChange={handleFieldChange}
          className="bg-slate-900 border border-slate-800 text-slate-100 rounded px-3 py-2 pr-8 text-sm focus:outline-none focus:border-blue-500 cursor-pointer appearance-none min-w-[140px]"
          id="task-sort-by"
        >
          <option value="updatedAt">Updated Time</option>
          <option value="annotationCount">Annotation Count</option>
          <option value="title">Title</option>
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[8px] opacity-60">
          ▼
        </div>
      </div>
      <button
        onClick={toggleOrder}
        className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 hover:text-white rounded px-3 py-2 text-sm font-semibold transition-colors"
        id="task-sort-order-btn"
      >
        {sortOrder === "asc" ? "↑ ASC" : "↓ DESC"}
      </button>
    </div>
  );
}
