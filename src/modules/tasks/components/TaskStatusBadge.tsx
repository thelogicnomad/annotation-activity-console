import React from "react";
import { TaskStatus } from "../types/Task";

interface TaskStatusBadgeProps {
  status: TaskStatus;
}

export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const getLabel = () => {
    switch (status) {
      case TaskStatus.TODO:
        return "Todo";
      case TaskStatus.IN_PROGRESS:
        return "In Progress";
      case TaskStatus.QA:
        return "QA";
      case TaskStatus.BLOCKED:
        return "Blocked";
      case TaskStatus.DONE:
        return "Done";
      default:
        return status;
    }
  };

  const getColorClasses = () => {
    switch (status) {
      case TaskStatus.TODO:
        return "bg-slate-500/10 border border-slate-500/20 text-slate-400";
      case TaskStatus.IN_PROGRESS:
        return "bg-blue-500/10 border border-blue-500/20 text-blue-400";
      case TaskStatus.QA:
        return "bg-purple-500/10 border border-purple-500/20 text-purple-400";
      case TaskStatus.BLOCKED:
        return "bg-rose-500/15 border border-rose-500/25 text-rose-400";
      case TaskStatus.DONE:
        return "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400";
      default:
        return "bg-slate-500/10 border border-slate-500/20 text-slate-400";
    }
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getColorClasses()}`}
      id={`badge-status-${status}`}
    >
      {getLabel()}
    </span>
  );
}
