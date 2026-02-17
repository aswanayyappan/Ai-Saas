import { useEffect } from "react";
import { usePortfolioWS } from "../../hooks/usePortfolioWS";
import { usePortfolioStore } from "../../store/portfolio.store";
import LiveDot from "../../components/common/LiveDot";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";

export default function LiveDashboard() {
  const { connect, disconnect } = usePortfolioWS();
  const { liveData, wsStatus } = usePortfolioStore();

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  // Use live data or fall back to empty structure
  const startups = liveData?.startups || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Live Market Data</h1>
          <p className="text-muted-foreground">Real-time valuation updates via WebSocket</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-muted/50 rounded-full border">
          <LiveDot status={wsStatus} />
          <span className="text-sm font-medium capitalize">{wsStatus}</span>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Live Ticker</CardTitle>
        </CardHeader>
        <CardContent>
            {startups.length === 0 && wsStatus === "connected" ? (
                <div className="text-center py-8 text-muted-foreground">Waiting for live data...</div>
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Startup</TableHead>
                            <TableHead className="text-right">Valuation</TableHead>
                            <TableHead className="text-right">Change (24h)</TableHead>
                            <TableHead className="text-right">Volume</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {startups.map((s) => (
                            <TableRow key={s.id}>
                                <TableCell className="font-medium">{s.name}</TableCell>
                                <TableCell className="text-right font-mono">${s.valuation.toLocaleString()}</TableCell>
                                <TableCell className={`text-right font-mono ${s.change >= 0 ? "text-green-600" : "text-red-600"}`}>
                                    {s.change > 0 ? "+" : ""}{s.change}%
                                </TableCell>
                                <TableCell className="text-right font-mono">{s.volume}</TableCell>
                            </TableRow>
                        ))}
                        {startups.length === 0 && (
                             // Demo data if connection is not pushing updates yet
                             [
                                { id: 1, name: "Demo Corp", valuation: 1250000, change: 2.5, volume: "12K" },
                                { id: 2, name: "Test Inc", valuation: 980000, change: -1.2, volume: "8K" }
                             ].map((s) => (
                                <TableRow key={s.id}>
                                <TableCell className="font-medium">{s.name}</TableCell>
                                <TableCell className="text-right font-mono">${s.valuation.toLocaleString()}</TableCell>
                                <TableCell className={`text-right font-mono ${s.change >= 0 ? "text-green-600" : "text-red-600"}`}>
                                    {s.change > 0 ? "+" : ""}{s.change}%
                                </TableCell>
                                <TableCell className="text-right font-mono">{s.volume}</TableCell>
                            </TableRow>
                             ))
                        )}
                    </TableBody>
                </Table>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
