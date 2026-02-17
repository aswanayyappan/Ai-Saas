import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { useAuthStore } from "./store/auth.store";
import { useUIStore } from "./store/ui.store";

// Layouts
import DashboardLayout from "./router/layouts/DashboardLayout";
import AuthLayout from "./router/layouts/AuthLayout";

// Components
import UpgradeModal from "./components/common/UpgradeModal";
import GlobalAlert from "./components/common/GlobalAlert";
import ProtectedRoute from "./router/ProtectedRoute";

// Auth Pages
import LoginPage from "./features/auth/LoginPage";
import SignupPage from "./features/auth/SignupPage";

// Founder Pages
import FounderDashboard from "./features/founder/FounderDashboard";
import AnalyzePage from "./features/founder/AnalyzePage";
// import CapabilityPage from "./features/founder/CapabilityPage"; // Placeholder if not created yet

// Investor Pages
import InvestorDashboard from "./features/investor/InvestorDashboard";
import MatchingPage from "./features/investor/MatchingPage";
import WhyInvestPage from "./features/investor/WhyInvestPage";
import SimulatorPage from "./features/investor/SimulatorPage";

// Portfolio Pages
import PortfolioOverview from "./features/portfolio/PortfolioOverview";
import LiveDashboard from "./features/portfolio/LiveDashboard";

// Admin Pages
import AdminDashboard from "./features/admin/AdminDashboard";
import JobMonitorPage from "./features/admin/JobMonitorPage";
import ServicesPage from "./features/admin/ServicesPage";

// 404
const NotFound = () => (
    <div className="flex h-screen items-center justify-center flex-col">
        <h1 className="text-4xl font-bold">404</h1>
        <p>Page not found</p>
    </div>
);

// Redirect root based on role
// Moved outside component to avoid re-definition issues
const RootRedirect = () => {
    const { isAuthenticated, user } = useAuthStore();
    
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (user?.role === "admin") return <Navigate to="/admin/dashboard" replace />;
    if (user?.role === "investor") return <Navigate to="/investor/dashboard" replace />;
    return <Navigate to="/founder/dashboard" replace />;
};

function App() {
  const { activeModal } = useUIStore();
  // removed usage of useAuthStore here as it wasn't used in render directly
  
  return (
    <QueryClientProvider client={queryClient}>
        <BrowserRouter>
            <GlobalAlert />
            <Routes>
                {/* Public Routes */}
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignupPage />} />
                </Route>

                {/* Dashboard Routes (Protected) */}
                <Route element={<DashboardLayout />}>
                    {/* Founder Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["founder"]} />}>
                        <Route path="/founder/dashboard" element={<FounderDashboard />} />
                        <Route path="/founder/analyze" element={<AnalyzePage />} />
                        <Route path="/founder/capability" element={<div className="p-6">Capability Page Placeholder</div>} />
                    </Route>

                    {/* Investor Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["investor"]} />}>
                        <Route path="/investor/dashboard" element={<InvestorDashboard />} />
                        <Route path="/investor/matches" element={<MatchingPage />} />
                        <Route path="/investor/why-invest" element={<WhyInvestPage />} />
                        <Route path="/investor/simulator" element={<SimulatorPage />} />
                    </Route>

                    {/* Portfolio Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["investor"]} />}>
                        <Route path="/portfolio" element={<PortfolioOverview />} />
                        <Route path="/portfolio/live" element={<LiveDashboard />} />
                    </Route>

                    {/* Admin Routes */}
                    <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                        <Route path="/admin/dashboard" element={<AdminDashboard />} />
                        <Route path="/admin/jobs" element={<JobMonitorPage />} />
                        <Route path="/admin/services" element={<ServicesPage />} />
                        <Route path="/admin/users" element={<div className="p-6">User Management Placeholder</div>} />
                    </Route>
                </Route>

                {/* Root & Catch-all */}
                <Route path="/" element={<RootRedirect />} />
                <Route path="*" element={<NotFound />} />
            </Routes>

            {/* Global Modals */}
            {activeModal === "upgrade" && <UpgradeModal />}
            
        </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
