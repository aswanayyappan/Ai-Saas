import { useState } from "react";
import AiStreamBox from "../../components/ai/AiStreamBox";
import { Select } from "../../components/ui/select"; // Using simple Select
import { Label } from "../../components/ui/label";
import RBACGate from "../../components/common/RBACGate";

// Mock startups
const startups = [
  { id: "s1", name: "FinTech Revolution" },
  { id: "s2", name: "HealthAI Pro" },
];

export default function WhyInvestPage() {
  const [selectedStartup, setSelectedStartup] = useState(startups[0].id);

  return (
    <RBACGate role="investor" premium>
        <div className="space-y-6 max-w-4xl mx-auto">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Why Invest? Analysis</h1>
            <p className="text-muted-foreground">
            Premium deep-dive generation on investment viability and risks.
            </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
            <Label>Select Startup</Label>
            <Select value={selectedStartup} onChange={(e) => setSelectedStartup(e.target.value)}>
                {startups.map((s) => (
                    <option key={s.id} value={s.id}>
                    {s.name}
                    </option>
                ))}
            </Select>
            </div>
        </div>

        <AiStreamBox
            title={`Investment Thesis: ${startups.find(s => s.id === selectedStartup)?.name}`}
            analysisType="why-invest" // Maps to API endpoint
            startupId={selectedStartup}
            formFields={
                <div className="text-sm text-muted-foreground">
                    Our AI will analyze market fit, team capabilities, and financial projections to generate a comprehensive investment memo.
                </div>
            }
        />
        </div>
    </RBACGate>
  );
}
