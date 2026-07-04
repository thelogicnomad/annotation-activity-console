import React from "react";
import { useAppSelector } from "@/store/hooks";
import { selectConnectionStatus } from "../store/tasksSelectors";

export function ConnectionStatusBadge() {
  const status = useAppSelector(selectConnectionStatus);

  const getLabel = () => {
    switch (status) {
      case "open":
        return "Live Connected";
      case "connecting":
        return "Connecting...";
      case "reconnecting":
        return "Reconnecting...";
      case "closed":
        return "Disconnected";
      default:
        return "Unknown";
    }
  };

  const getBgColor = () => {
    switch (status) {
      case "open":
        return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
      case "connecting":
      case "reconnecting":
        return "bg-amber-500/10 border-amber-500/20 text-amber-400";
      case "closed":
        return "bg-rose-500/10 border-rose-500/20 text-rose-400";
      default:
        return "bg-slate-500/10 border-slate-500/20 text-slate-400";
    }
  };

  const getDotColor = () => {
    switch (status) {
      case "open":
        return "bg-emerald-400 shadow-[0_0_8px_#34d399]";
      case "connecting":
      case "reconnecting":
        return "bg-amber-400 animate-pulse";
      case "closed":
        return "bg-rose-400";
      default:
        return "bg-slate-400";
    }
  };

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 border rounded-full text-xs font-semibold ${getBgColor()}`}
      id="connection-status-badge"
    >
      <span className={`w-2 h-2 rounded-full ${getDotColor()}`} />
      <span>{getLabel()}</span>
    </div>
  );
}
