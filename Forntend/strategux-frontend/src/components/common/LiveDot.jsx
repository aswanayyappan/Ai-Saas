import { cn } from "../../lib/utils";

export default function LiveDot({ status = "disconnected", className }) {
  const color = {
    connected: "bg-green-500",
    connecting: "bg-yellow-500",
    disconnected: "bg-red-500",
    error: "bg-red-500",
  }[status] || "bg-gray-400";

  return (
    <div className={cn("relative flex items-center justify-center w-3 h-3", className)}>
      {status === "connected" && (
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
      )}
      <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", color)}></span>
    </div>
  );
}
