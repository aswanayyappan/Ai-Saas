import React from "react";
import { useQuery } from "@tanstack/react-query";
import { founderAPI } from "../../api/founder.api";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Loader2, TrendingUp, Users, DollarSign, Activity } from "lucide-react";
import { Link } from "react-router-dom";

export default function FounderDashboard() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["founder", "dashboard"],
    queryFn: founderAPI.getDashboard,
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = [
    { label: "My Startups", value: dashboard?.startupsCount || 0, icon: TrendingUp },
    { label: "Total Valuation", value: "$3.3M", icon: DollarSign }, // Mock data as per typical dashboard
    { label: "Investor Views", value: "1,240", icon: Users },
    { label: "AI Analyses", value: dashboard?.analysesCount || 0, icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Founder Dashboard</h1>
        <Link to="/founder/analyze">
          <Button>New Analysis</Button>
        </Link>
      </div>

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
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            {/* Placeholder for a main chart or activity feed */}
            <div className="h-[200px] flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-md">
              Activity Chart Placeholder
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {/* Mock activity items */}
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="flex items-center">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">
                      AI Analysis Completed
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Financial audit for generic-startup-id
                    </p>
                  </div>
                  <div className="ml-auto font-medium text-green-500">+12%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
