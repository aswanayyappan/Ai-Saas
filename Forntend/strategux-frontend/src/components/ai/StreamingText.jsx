import { useRef, useEffect } from "react";
// import { ScrollArea } from "../ui/scroll-area"; // Removed unused import
import { cn } from "../../lib/utils";

// Simple ScrollArea fallback if we don't have the radix component handy yet
const ScrollAreaFallback = ({ className, children }) => (
  <div className={cn("overflow-auto", className)}>{children}</div>
);

export default function StreamingText({ text, status, className }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [text]);

  const isStreaming = status === "streaming";

  return (
    <ScrollAreaFallback className={cn("h-[400px] w-full rounded-md border p-4 bg-muted/30 font-mono text-sm", className)}>
      <div ref={scrollRef} className="whitespace-pre-wrap">
        {text}
        {isStreaming && (
          <span className="inline-block w-2 h-4 ml-1 align-middle bg-primary animate-pulse" />
        )}
      </div>
    </ScrollAreaFallback>
  );
}
