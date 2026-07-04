import React from "react";
import { Task } from "../types/Task";
import { TaskStatusBadge } from "./TaskStatusBadge";

interface TaskRowProps {
  task: Task;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function TaskRow({ task, isSelected, onSelect }: TaskRowProps) {
  const formattedDate = new Date(task.updatedAt).toLocaleString();

  const handleRowClick = () => {
    onSelect(task.id);
  };

  const getRowClasses = () => {
    let classes = "cursor-pointer border-b border-slate-900 hover:bg-slate-900/40 transition-colors";
    if (isSelected) {
      classes += " bg-blue-500/10 hover:bg-blue-500/15";
    }
    if (task.isPlaceholder) {
      classes += " opacity-70 bg-amber-500/5";
    }
    return classes;
  };

  return (
    <tr className={getRowClasses()} onClick={handleRowClick} id={`task-row-${task.id}`}>
      <td className="px-4 py-3 font-semibold text-slate-300">{task.id}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-slate-100">{task.title}</span>
          {task.isPlaceholder && (
            <span className="text-[10px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20 font-medium">
              Live Event
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        <span className="bg-slate-800 border border-slate-700 text-slate-300 text-[10px] px-2 py-0.5 rounded uppercase font-medium">
          {task.type}
        </span>
      </td>
      <td className="px-4 py-3">
        <TaskStatusBadge status={task.status} />
      </td>
      <td className="px-4 py-3 text-slate-300">
        {task.assignee ? (
          <span className="inline-flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
              {task.assignee.name.charAt(0)}
            </span>
            <span>{task.assignee.name}</span>
          </span>
        ) : (
          <span className="text-slate-500 italic">Unassigned</span>
        )}
      </td>
      <td className="px-4 py-3 text-center text-slate-300">{task.annotationCount}</td>
      <td className="px-4 py-3 text-slate-400 text-xs">{formattedDate}</td>
    </tr>
  );
}
