import React from "react";

interface TaskListErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function TaskListErrorState({ message, onRetry }: TaskListErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center p-12 text-center bg-rose-950/20 border border-dashed border-rose-500/25 rounded-lg gap-4"
      id="task-list-error-state"
    >
      <h3 className="text-rose-400 font-semibold text-lg">⚠️ Error Fetching Tasks</h3>
      <p className="text-slate-400 text-sm max-w-md">
        {message}
      </p>
      <button
        onClick={onRetry}
        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded text-sm transition-colors"
        id="task-list-retry-btn"
      >
        Retry Request
      </button>
    </div>
  );
}
