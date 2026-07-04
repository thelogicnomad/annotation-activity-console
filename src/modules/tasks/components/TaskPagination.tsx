import React from "react";
import { useAppSelector } from "@/store/hooks";
import { selectPagination } from "../store/tasksSelectors";

interface TaskPaginationProps {
  onChangePage: (page: number) => void;
}

export function TaskPagination({ onChangePage }: TaskPaginationProps) {
  const { page, pageSize, total } = useAppSelector(selectPagination);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2" id="task-pagination">
      <span className="text-sm text-slate-400">
        Showing page <strong className="text-slate-200">{page}</strong> of <strong className="text-slate-200">{totalPages}</strong> ({total} total tasks)
      </span>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChangePage(page - 1)}
          disabled={page <= 1}
          className="bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 rounded px-3 py-1.5 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          id="task-prev-page-btn"
        >
          Previous
        </button>
        <button
          onClick={() => onChangePage(page + 1)}
          disabled={page >= totalPages}
          className="bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 rounded px-3 py-1.5 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          id="task-next-page-btn"
        >
          Next
        </button>
      </div>
    </div>
  );
}
