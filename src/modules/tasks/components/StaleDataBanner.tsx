import React from "react";
import { useAppSelector } from "@/store/hooks";
import { selectStaleState } from "../store/tasksSelectors";

export function StaleDataBanner() {
  const isStale = useAppSelector(selectStaleState);

  if (!isStale) return null;

  return (
    <div
      className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs px-3 py-1.5 rounded-lg flex items-center gap-2"
      id="stale-data-banner"
    >
      <span>⚠️ Viewing cached task list. Revalidating with server...</span>
    </div>
  );
}
