import React from "react";
import { useStreamedSummary } from "../hooks/useStreamedSummary";
import { SanitizedMarkdown } from "./SanitizedMarkdown";

interface StreamedSummaryPanelProps {
  taskId: string;
}

export function StreamedSummaryPanel({ taskId }: StreamedSummaryPanelProps) {
  const { content, loading, error } = useStreamedSummary(taskId);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-800 pt-4 flex-1 min-h-0" id="streamed-summary-panel">
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">AI Summary Stream</div>
      {error && (
        <div
          className="text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded text-xs mb-2"
          id="summary-streaming-error-banner"
        >
          ⚠️ Stream failed: {error}
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-3 rounded bg-slate-950/40 border border-slate-900 text-sm leading-relaxed">
        {content ? (
          <SanitizedMarkdown content={content} />
        ) : loading ? (
          <div className="flex flex-col gap-2 py-2">
            <div className="h-4 bg-slate-800 rounded animate-pulse w-[80%]" />
            <div className="h-4 bg-slate-800 rounded animate-pulse w-[95%]" />
            <div className="h-4 bg-slate-800 rounded animate-pulse w-[65%]" />
          </div>
        ) : (
          <span className="text-slate-500 italic">Waiting for summary...</span>
        )}

        {loading && content && (
          <div
            className="inline-flex items-center gap-1.5 text-xs text-blue-400 mt-3"
            id="summary-streaming-indicator"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse shadow-[0_0_6px_#60a5fa]" />
            <span>Streaming...</span>
          </div>
        )}
      </div>
    </div>
  );
}
