import React from "react";

export function TaskListSkeleton() {
  const rows = Array.from({ length: 6 }, (_, i) => i);
  return (
    <div className="w-full overflow-x-auto border border-slate-800 rounded-lg bg-slate-950/40" id="task-list-skeleton">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-slate-900 sticky top-0">
          <tr>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Title</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Assignee</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Annotations</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Updated At</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row} className="border-b border-slate-900">
              <td className="px-4 py-3"><div className="h-4 bg-slate-800 rounded animate-pulse w-8" /></td>
              <td className="px-4 py-3"><div className="h-4 bg-slate-800 rounded animate-pulse w-40" /></td>
              <td className="px-4 py-3"><div className="h-5 bg-slate-800 rounded animate-pulse w-16" /></td>
              <td className="px-4 py-3"><div className="h-5 bg-slate-800 rounded animate-pulse w-20" /></td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-slate-800 rounded-full animate-pulse" />
                  <div className="h-4 bg-slate-800 rounded animate-pulse w-16" />
                </div>
              </td>
              <td className="px-4 py-3"><div className="h-4 bg-slate-800 rounded animate-pulse w-6 mx-auto" /></td>
              <td className="px-4 py-3"><div className="h-4 bg-slate-800 rounded animate-pulse w-28" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
