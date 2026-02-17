import { useQuery } from "@tanstack/react-query";
import { investorAPI } from "../../api/investor.api";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Loader2 } from "lucide-react";

export default function MatchingPage() {
  const { data: matches, isLoading } = useQuery({
    queryKey: ["investor", "matches"],
    queryFn: () => investorAPI.getMatches(),
  });
  
  // Mock data if API fails or empty
  const displayMatches = matches?.length ? matches : [
      { id: 1, name: "SolarFlare", sector: "Energy", stage: "Series A", matchScore: 95, description: "Next-gen solar panel efficiency optimization using AI." },
      { id: 2, name: "BioGen", sector: "Healthcare", stage: "Seed", matchScore: 88, description: "Personalized medicine based on genetic markers." },
      { id: 3, name: "FinFlow", sector: "FinTech", stage: "Series B", matchScore: 82, description: "Automated cash flow management for SMEs." },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Startup Matches</h1>
        <p className="text-muted-foreground">
          AI-curated startups matching your investment thesis.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {displayMatches.map((startup) => (
          <Card key={startup.id} className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                  <CardTitle>{startup.name}</CardTitle>
                  <Badge variant="secondary">{startup.matchScore}% Match</Badge>
              </div>
              <CardDescription>{startup.sector} • {startup.stage}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-muted-foreground">
                {startup.description}
              </p>
            </CardContent>
            <CardFooter>
              <Button className="w-full">View Details</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
