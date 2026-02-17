import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminAPI } from "../../api/admin.api";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Loader2, RotateCw } from "lucide-react";
import { useNotificationStore } from "../../store/notification.store";

export default function JobMonitorPage() {
  const queryClient = useQueryClient();
  const { addAlert } = useNotificationStore();

  const { data: jobs, isLoading } = useQuery({
    queryKey: ["admin", "jobs"],
    queryFn: () => adminAPI.getJobs(),
    refetchInterval: 10000, // Refresh every 10s
    staleTime: 0, // Always fetch fresh
  });

  const retryMutation = useMutation({
    mutationFn: (jobId) => adminAPI.retryJob(jobId),
    onSuccess: () => {
      addAlert("success", "Job retry triggered");
      queryClient.invalidateQueries(["admin", "jobs"]);
    },
    onError: () => {
        addAlert("error", "Failed to retry job");
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Fallback data
  const displayJobs = jobs || [
      { id: "j1", type: "financial", user: "user@example.com", status: "completed", duration: "12s", created: "2 mins ago" },
      { id: "j2", type: "competitor", user: "founder@test.com", status: "processing", duration: "-", created: "30s ago" },
      { id: "j3", type: "market", user: "investor@test.com", status: "failed", error: "Groq API Timeout", created: "5 mins ago" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">AI Job Monitor</h1>
        <Button variant="outline" onClick={() => queryClient.invalidateQueries(["admin", "jobs"])}>
            <RotateCw className="mr-2 h-4 w-4" />
            Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Recent Jobs</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Job ID</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {displayJobs.map((job) => (
                        <TableRow key={job.id}>
                            <TableCell className="font-mono text-xs">{job.id}</TableCell>
                            <TableCell className="capitalize">{job.type}</TableCell>
                            <TableCell>{job.user}</TableCell>
                            <TableCell>
                                <Badge variant={
                                    job.status === "completed" ? "secondary" : 
                                    job.status === "processing" ? "default" :
                                    job.status === "failed" ? "destructive" : "outline"
                                }>
                                    {job.status}
                                </Badge>
                                {job.error && (
                                    <div className="text-xs text-destructive mt-1 max-w-[200px] truncate" title={job.error}>
                                        {job.error}
                                    </div>
                                )}
                            </TableCell>
                            <TableCell>{job.duration}</TableCell>
                            <TableCell>{job.created}</TableCell>
                            <TableCell className="text-right">
                                {job.status === "failed" && (
                                    <Button 
                                        size="sm" 
                                        variant="outline"
                                        onClick={() => retryMutation.mutate(job.id)}
                                        disabled={retryMutation.isLoading}
                                    >
                                        Retry
                                    </Button>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
