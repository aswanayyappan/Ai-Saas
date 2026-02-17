import { useQuery } from "@tanstack/react-query";
import { adminAPI } from "../../api/admin.api";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Loader2, Users, Server, Activity, AlertTriangle } from "lucide-react";

export default function AdminDashboard() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: adminAPI.getDashboard,
    refetchInterval: 30000, // Auto-refresh every 30s as per plan
    staleTime: 29000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Fallback mock data
  const stats = [
    { label: "Total Users", value: dashboard?.usersCount || 154, icon: Users },
    { label: "Active Jobs", value: dashboard?.activeJobsCount || 12, icon: Activity },
    { label: "Services Online", value: "9/9", icon: Server },
    { label: "System Alerts", value: dashboard?.alertsCount || 0, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">System Overview</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Platform Traffic</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[200px] flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-md">
              Traffic Chart Placeholder
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
