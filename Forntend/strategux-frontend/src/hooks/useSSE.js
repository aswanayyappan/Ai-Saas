import { useState, useEffect, useRef } from "react";

export const useSSE = (url) => {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("idle"); // idle, streaming, done, error
  const eventSourceRef = useRef(null);

  useEffect(() => {
    if (!url) return;

    setStatus("streaming");
    setText("");

    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.chunk) {
          setText((prev) => prev + data.chunk);
        }
        if (data.done) {
          setStatus("done");
          eventSource.close();
        }
      } catch (e) {
        // Handle plain text
        setText((prev) => prev + event.data);
      }
    };

    eventSource.onerror = (err) => {
      console.error("SSE Error:", err);
      setStatus("error");
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [url]);

  const reset = () => {
    setText("");
    setStatus("idle");
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
  };

  return { text, status, reset };
};
