import { useState, useEffect } from "react";

export function useStreamedSummary(taskId: string | null) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!taskId) {
      setContent("");
      setLoading(false);
      setError(null);
      return;
    }

    // Set up AbortController for stream cancellation on switch/unmount
    const abortController = new AbortController();
    setContent("");
    setLoading(true);
    setError(null);

    const apiBase = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
    const url = `${apiBase}/api/tasks/${taskId}/summary`;

    async function consumeSSE() {
      try {
        const response = await fetch(url, {
          signal: abortController.signal,
          headers: {
            Accept: "text/event-stream",
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to load summary: ${response.statusText} (${response.status})`);
        }

        if (!response.body) {
          throw new Error("No response stream body found");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // Parse line by line
          const lines = buffer.split("\n");
          // Keep incomplete line in buffer
          buffer = lines.pop() || "";

          let hasEnded = false;
          let chunkText = "";

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;

            if (trimmedLine.startsWith("data: ")) {
              const dataContent = trimmedLine.slice(6);
              if (dataContent === "end") {
                hasEnded = true;
                break;
              }

              try {
                // Parse the JSON string segment sent by the mock server
                const chunk = JSON.parse(dataContent) as string;
                chunkText += chunk;
              } catch {
                // Fallback to raw string if JSON parsing fails
                chunkText += dataContent;
              }
            } else if (trimmedLine.startsWith("event: done")) {
              hasEnded = true;
            }
          }

          if (chunkText) {
            setContent((prev) => prev + chunkText);
          }

          if (hasEnded) {
            await reader.cancel();
            break;
          }
        }

        setLoading(false);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          // Ignored: expected when selecting a new task aborts the previous request
          return;
        }
        console.error("SSE connection failure:", err);
        setError(err instanceof Error ? err.message : "Failed to load streamed summary");
        setLoading(false);
      }
    }

    consumeSSE();

    return () => {
      // Abort the fetch operation and trigger reader cancellation
      abortController.abort();
    };
  }, [taskId]);

  return { content, loading, error };
}
