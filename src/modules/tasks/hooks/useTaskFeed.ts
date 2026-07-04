import { useEffect, useRef } from "react";
import { useAppDispatch } from "@/store/hooks";
import { createWebSocketClient } from "@/lib/createWebSocketClient";
import {
  updateTaskFromWs,
  incrementAnnotationCount,
  addWsEvent,
  setWsConnectionStatus,
} from "../store/tasksSlice";
import { WebSocketEvent } from "@/types/events";
import { normalizeStatus } from "../api/normalize";

export function useTaskFeed() {
  const dispatch = useAppDispatch();
  const clientRef = useRef<{ close: () => void } | null>(null);

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_BASE || "ws://localhost:4000/ws";

    const client = createWebSocketClient({
      url: wsUrl,
      onStatusChange: (status) => {
        dispatch(setWsConnectionStatus(status));
      },
      onMessage: (event: WebSocketEvent) => {
        switch (event.kind) {
          case "task.updated": {
            const { id, status, updatedAt } = event.payload;
            const normalized = normalizeStatus(status);

            // Dispatch task properties update
            dispatch(
              updateTaskFromWs({
                id,
                status: normalized.status,
                rawStatus: normalized.rawStatus,
                updatedAt,
              })
            );

            // Append event log to feed
            dispatch(
              addWsEvent({
                taskId: id,
                event: {
                  type: "task.updated",
                  timestamp: updatedAt,
                  detail: `Status updated to "${status}"`,
                },
              })
            );
            break;
          }

          case "task.assigned": {
            const { id, assignee } = event.payload;
            const timestamp = Date.now();

            dispatch(
              updateTaskFromWs({
                id,
                assignee,
                updatedAt: timestamp,
              })
            );

            dispatch(
              addWsEvent({
                taskId: id,
                event: {
                  type: "task.assigned",
                  timestamp,
                  detail: assignee
                    ? `Assigned to ${assignee.name}`
                    : "Task unassigned",
                },
              })
            );
            break;
          }

          case "annotation.created": {
            const { taskId, by, at } = event.payload;

            dispatch(
              incrementAnnotationCount({
                taskId,
                updatedAt: at,
              })
            );

            dispatch(
              addWsEvent({
                taskId,
                event: {
                  type: "annotation.created",
                  timestamp: at,
                  detail: `Annotation added by ${by}`,
                },
              })
            );
            break;
          }
        }
      },
    });

    clientRef.current = client;

    return () => {
      if (clientRef.current) {
        clientRef.current.close();
        clientRef.current = null;
      }
    };
  }, [dispatch]);
}
