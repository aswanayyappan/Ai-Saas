import { useState } from "react";
import { useSSE } from "../../hooks/useSSE";
import { api } from "../../lib/axios"; // Use the axios instance directly or the api wrapper
import { Button } from "../ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card";
import StreamingText from "./StreamingText";
import { Loader2, Download, RefreshCw } from "lucide-react";
import { analysisAPI, aiAPI } from "../../api/analysis.api"; // Wait, I need to check exact imports

// Correcting import assumptions based on previous file creations
import { analysisAPI as _analysisAPI } from "../../api/analysis.api";
import { aiAPI as _aiAPI } from "../../api/ai.api";

export default function AiStreamBox({ analysisType, startupId, title, formFields, onComplete }) {
  const [streamUrl, setStreamUrl] = useState(null);
  const [jobId, setJobId] = useState(null);
  const [finalResult, setFinalResult] = useState(null);
  const { text, status, reset } = useSSE(streamUrl);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFinalResult(null);
    reset();

    try {
      // Collect form data
      const formData = new FormData(e.target);
      const data = Object.fromEntries(formData.entries());

      // Trigger analysis
      const response = await _analysisAPI.trigger(analysisType, startupId, data);
      setJobId(response.jobId);
      setStreamUrl(response.streamUrl);
    } catch (error) {
      console.error("Analysis trigger failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!jobId) return;
    try {
      const result = await _aiAPI.getJob(jobId);
      setFinalResult(result);
      if (onComplete) onComplete(result);
    } catch (error) {
      console.error("Failed to fetch final result:", error);
    }
  };

  return (
    <Card className="w-full">
        <CardHeader>
            <CardTitle>{title || "AI Analysis"}</CardTitle>
        </CardHeader>
      <CardContent className="space-y-4">
        {/* Input Form - only show if not done or streaming, or if we want to allow re-run */}
        {status === "idle" && (
            <form id="ai-form" onSubmit={handleSubmit} className="space-y-4">
            {formFields}
            </form>
        )}

        {/* Streaming Output */}
        {(status !== "idle" || text) && (
            <div className="space-y-2">
                <StreamingText text={text} status={status} />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="capitalize">Status: {status}</span>
                    {status === "streaming" && <Loader2 className="w-3 h-3 animate-spin"/>}
                </div>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
            {status === "idle" ? (
                <Button type="submit" form="ai-form" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Generate Analysis
                </Button>
            ) : (
                <Button variant="outline" onClick={reset}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reset
                </Button>
            )}

            {status === "done" && (
                <Button onClick={handleSave} disabled={!!finalResult}>
                    <Download className="mr-2 h-4 w-4" />
                    Save Result
                </Button>
            )}
      </CardFooter>
    </Card>
  );
}
