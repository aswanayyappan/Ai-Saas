import { useState } from "react";
import ROIChart from "../../components/charts/ROIChart";
import AiStreamBox from "../../components/ai/AiStreamBox";
import RBACGate from "../../components/common/RBACGate";
import { Select } from "../../components/ui/select";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";

// Mock startups
const startups = [
  { id: "s1", name: "FinTech Revolution" },
  { id: "s2", name: "HealthAI Pro" },
];

export default function SimulatorPage() {
  const [selectedStartup, setSelectedStartup] = useState(startups[0].id);
  const [investmentAmount, setInvestmentAmount] = useState(50000);
  const [chartData, setChartData] = useState([]);

  // Handler when AI completes the simulation
  const handleSimulationComplete = (result) => {
    // Expect result to contain chart data structure
    if (result && result.chartData) {
        setChartData(result.chartData);
    } else {
        // Fallback mock/demo data if AI result structure varies
        setChartData([
            { year: "2024", conservative: 52000, moderate: 65000, aggressive: 85000 },
            { year: "2025", conservative: 55000, moderate: 85000, aggressive: 140000 },
            { year: "2026", conservative: 60000, moderate: 110000, aggressive: 250000 },
            { year: "2027", conservative: 65000, moderate: 150000, aggressive: 450000 },
        ]);
    }
  };

  return (
    <RBACGate role="investor" premium>
        <div className="space-y-6 max-w-5xl mx-auto">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">ROI Simulator</h1>
            <p className="text-muted-foreground">
            Project returns based on different growth scenarios.
            </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>Startup</Label>
                    <Select value={selectedStartup} onChange={(e) => setSelectedStartup(e.target.value)}>
                        {startups.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </Select>
                </div>
                
                <div className="space-y-2">
                    <Label>Investment Amount ($)</Label>
                    <Input 
                        type="number" 
                        value={investmentAmount} 
                        onChange={(e) => setInvestmentAmount(Number(e.target.value))} 
                    />
                </div>

                <AiStreamBox
                    title="Run Simulation"
                    analysisType="roi-simulator"
                    startupId={selectedStartup}
                    onComplete={handleSimulationComplete}
                    formFields={
                        <input type="hidden" name="amount" value={investmentAmount} />
                    }
                />
            </div>

            <div>
                <ROIChart data={chartData} />
            </div>
        </div>
        </div>
    </RBACGate>
  );
}
