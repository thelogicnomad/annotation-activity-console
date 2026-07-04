import { WebSocketEvent } from "@/types/events";

export type ConnectionStatus = "connecting" | "open" | "reconnecting" | "closed";

interface WebSocketClientOptions {
  url: string;
  onMessage: (event: WebSocketEvent) => void;
  onStatusChange: (status: ConnectionStatus) => void;
}

export function createWebSocketClient({
  url,
  onMessage,
  onStatusChange,
}: WebSocketClientOptions) {
  let ws: WebSocket | null = null;
  let reconnectTimeout: NodeJS.Timeout | null = null;
  let attempt = 0;
  const baseDelay = 1000; // Starting delay: 1s
  const maxDelay = 16000; // Exponential cap: 16s
  let isClosedIntentionally = false;

  function connect() {
    cleanupSocket();

    if (attempt > 0) {
      onStatusChange("reconnecting");
    } else {
      onStatusChange("connecting");
    }

    try {
      ws = new WebSocket(url);

      ws.onopen = () => {
        attempt = 0;
        onStatusChange("open");
      };

      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as WebSocketEvent;
          onMessage(parsed);
        } catch (error) {
          console.warn("WebSocket incoming message parse failure:", error);
        }
      };

      ws.onclose = () => {
        cleanupSocket();
        if (!isClosedIntentionally) {
          onStatusChange("closed");
          scheduleReconnect();
        }
      };

      ws.onerror = (error) => {
        // Log as warning since the client manages automatic backoff reconnection
        console.warn("WebSocket connection encountered an error:", error);
      };
    } catch (error) {
      console.error("WebSocket initialization error:", error);
      onStatusChange("closed");
      if (!isClosedIntentionally) {
        scheduleReconnect();
      }
    }
  }

  function scheduleReconnect() {
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout);
    }
    // Calculate exponential delay: 2^attempt * baseDelay
    const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
    attempt++;
    reconnectTimeout = setTimeout(() => {
      connect();
    }, delay);
  }

  function cleanupSocket() {
    if (ws) {
      // Remove event handlers to avoid memory leaks/double triggers
      ws.onopen = null;
      ws.onmessage = null;
      ws.onclose = null;
      ws.onerror = null;
      try {
        ws.close();
      } catch {
        // ignore close errors on dirty disconnects
      }
      ws = null;
    }
  }

  function close() {
    isClosedIntentionally = true;
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout);
      reconnectTimeout = null;
    }
    cleanupSocket();
    onStatusChange("closed");
  }

  // Initialize connection
  connect();

  return {
    close,
  };
}
