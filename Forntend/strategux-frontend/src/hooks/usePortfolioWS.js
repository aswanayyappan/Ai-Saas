import { useRef, useCallback } from "react";
import { usePortfolioStore } from "../store/portfolio.store";

export const usePortfolioWS = () => {
  const wsRef = useRef(null);
  const { setLiveData, setWsStatus, updateStartup } = usePortfolioStore();

  const connect = useCallback(() => {
    // Prevent multiple connections
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setWsStatus("connecting");
    const ws = new WebSocket("ws://localhost:3000/portfolio/live"); // Adjust URL as needed

    ws.onopen = () => {
      setWsStatus("connected");
      console.log("Portfolio WS Connected");
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === "INITIAL_DATA") {
            setLiveData(message.data);
        } else if (message.type === "UPDATE") {
            updateStartup(message.startupId, message.changes);
        }
      } catch (error) {
        console.error("WS Message Error:", error);
      }
    };

    ws.onclose = () => {
        setWsStatus("disconnected");
        // simple reconnect logic could go here
    };

    ws.onerror = () => {
        setWsStatus("error");
    };

    wsRef.current = ws;
  }, [setLiveData, setWsStatus, updateStartup]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
        wsRef.current.close();
    }
  }, []);

  return { connect, disconnect };
};
