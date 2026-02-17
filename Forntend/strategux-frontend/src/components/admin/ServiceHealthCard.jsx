import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Activity } from "lucide-react";

export default function ServiceHealthCard({ serviceName, port, status, consumerCount }) {
  const isHealthy = status === "healthy" || status === "online"; // Adjust based on real backend health check response

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {serviceName}
        </CardTitle>
        <Activity className={`h-4 w-4 ${isHealthy ? "text-green-500" : "text-red-500"}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold flex items-center gap-2">
          {port}
          <Badge variant={isHealthy ? "default" : "destructive"} className="text-xs h-5">
            {status || "Unknown"}
          </Badge>
        </div>
        {consumerCount !== undefined && (
          <p className="text-xs text-muted-foreground mt-1">
            Consumers: {consumerCount}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
