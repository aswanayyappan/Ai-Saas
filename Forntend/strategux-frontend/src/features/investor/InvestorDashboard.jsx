import { useQuery } from "@tanstack/react-query";
import { investorAPI } from "../../api/investor.api";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Loader2, Users, PieChart, TrendingUp, Target } from "lucide-react";

export default function InvestorDashboard() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["investor", "dashboard"],
    queryFn: investorAPI.getDashboard,
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Placeholder data if API returns empty/null during dev
  const stats = [
    { label: "Matches Found", value: dashboard?.matchesCount || 12, icon: Target },
    { label: "Portfolio Value", value: "$4.2M", icon: PieChart },
    { label: "Active Investments", value: 5, icon: TrendingUp },
    { label: "Deal Flow", value: "24/mo", icon: Users },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Investor Dashboard</h1>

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
            <CardTitle>Portfolio Performance</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[200px] flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-md">
              Chart Placeholder
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Matches</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Mock items */}
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="space-y-1">
                     <p className="text-sm font-medium">EcoTech Solutions</p>
                     <p className="text-xs text-muted-foreground">Clean Energy • Series A</p>
                  </div>
                  <div className="text-sm font-bold text-green-600">98% Match</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
