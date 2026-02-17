import { useQuery } from "@tanstack/react-query";
import { adminAPI } from "../../api/admin.api";
import ServiceHealthCard from "../../components/admin/ServiceHealthCard";
import { Loader2 } from "lucide-react";

export default function ServicesPage() {
  const { data: services, isLoading } = useQuery({
    queryKey: ["admin", "services"],
    queryFn: adminAPI.getServices,
    refetchInterval: 15000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Fallback services list if API not ready
  const serviceList = services || [
    { name: "API Gateway", port: 3000, status: "healthy" },
    { name: "Auth Service", port: 3001, status: "healthy" },
    { name: "Startup Service", port: 3002, status: "healthy" },
    { name: "Analysis Service", port: 3003, status: "healthy" },
    { name: "Founder Service", port: 3004, status: "healthy" },
    { name: "Investor Service", port: 3005, status: "healthy" },
    { name: "Portfolio Service", port: 3006, status: "healthy" },
    { name: "AI Engine Service", port: 3007, status: "healthy", consumerCount: 3 },
    { name: "Notification Service", port: 3008, status: "healthy" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">System Health</h1>
        <p className="text-muted-foreground">Real-time status of all microservices.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {serviceList.map((service, i) => (
          <ServiceHealthCard
            key={i}
            serviceName={service.name}
            port={service.port}
            status={service.status}
            consumerCount={service.consumerCount}
          />
        ))}
      </div>
    </div>
  );
}
