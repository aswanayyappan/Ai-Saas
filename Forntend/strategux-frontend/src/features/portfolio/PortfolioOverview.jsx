import { useQuery } from "@tanstack/react-query";
import { portfolioAPI } from "../../api/portfolio.api";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Loader2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function PortfolioOverview() {
  const { data: portfolio, isLoading } = useQuery({
    queryKey: ["portfolio"],
    queryFn: portfolioAPI.get,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Mock data for UI development if API empty
  const items = portfolio?.items || [
      { id: 1, name: "SolarFlare", shares: 5000, value: 52000, change: 12 },
      { id: 2, name: "BioGen", shares: 2000, value: 18000, change: -4 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">My Portfolio</h1>
        <Link to="/portfolio/live">
            <Button>
                Live Dashboard
            </Button>
        </Link>
      </div>

      <div className="grid gap-6">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex items-center justify-between p-6">
              <div className="space-y-1">
                <h3 className="font-bold text-lg">{item.name}</h3>
                <p className="text-sm text-muted-foreground">{item.shares.toLocaleString()} Shares</p>
              </div>
              
              <div className="text-right">
                <div className="font-bold text-xl">${item.value.toLocaleString()}</div>
                <div className={`flex items-center justify-end text-sm font-medium ${item.change >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {item.change >= 0 ? <ArrowUpRight className="w-4 h-4 mr-1"/> : <ArrowDownRight className="w-4 h-4 mr-1"/>}
                    {Math.abs(item.change)}%
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
