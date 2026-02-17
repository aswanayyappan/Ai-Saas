import { useState } from "react";
import AiStreamBox from "../../components/ai/AiStreamBox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select"; // Using our custom simple Select
import { Label } from "../../components/ui/label";

// Mock startups for selection if specific API not ready or just for UI dev
const startups = [
  { id: "s1", name: "FinTech Revolution" },
  { id: "s2", name: "HealthAI Pro" },
];

export default function AnalyzePage() {
  const [selectedStartup, setSelectedStartup] = useState(startups[0].id);
  const [analysisType, setAnalysisType] = useState("financial");

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Analysis</h1>
        <p className="text-muted-foreground">
          Generate comprehensive reports using our Llama 3.3-70B engine.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Select Startup</Label>
          <Select value={selectedStartup} onChange={(e) => setSelectedStartup(e.target.value)}>
             {/* Note: Standard select uses onChange with event. Simple Select custom component might need prop adjustment if using Radix-like API.
                 My custom Select implementation uses native select, so expects standard children <option>.
                 And `value` / `onChange` props directly on the Select wrapper if I built it that way,
                 BUT looking at my Select implementation:
                 It renders a <select> with {...props}. So `onChange` is correct.
             */}
              {startups.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </Select>
        </div>

        <div className="space-y-2">
            <Label>Analysis Type</Label>
            <Select value={analysisType} onChange={(e) => setAnalysisType(e.target.value)}>
                <option value="financial">Financial Health</option>
                <option value="competitor">Competitor Analysis</option>
                <option value="market">Market Research</option>
                <option value="capability">Capability Audit</option>
            </Select>
        </div>
      </div>

      <AiStreamBox
        title={`${analysisType.charAt(0).toUpperCase() + analysisType.slice(1)} Analysis`}
        analysisType={analysisType}
        startupId={selectedStartup}
        formFields={
            // Optional extra fields based on type could go here
            <div className="text-sm text-muted-foreground">
                Ready to generate report using specialized parameters.
            </div>
        }
      />
    </div>
  );
}
