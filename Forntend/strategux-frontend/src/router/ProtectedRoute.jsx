import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import { useUIStore } from "../store/ui.store";

export default function ProtectedRoute({ allowedRoles = [], requirePremium = false }) {
  const { user, isAuthenticated } = useAuthStore();
  const { openModal } = useUIStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirect to their appropriate dashboard or a 403 page
    // For simplicity, redirecting to their dashboard if logged in, or login if not.
    // Actually, a dedicated 403 page is better, but let's just go back to root which handles redirects in main app
    return <Navigate to="/" replace />;
  }

  if (requirePremium && user.tier !== "premium") {
    // This is a route guard, so we can't just show a modal and stay on the page easily without mounting it.
    // Instead, we might redirect or show a "Premium Required" full page.
    // For this implementation, let's trigger the modal and redirect back/home?
    // Better pattern: Render a "Premium Locked" view component.
    return (
        <div className="flex h-screen items-center justify-center flex-col gap-4">
            <h1 className="text-2xl font-bold">Premium Feature</h1>
            <p>You need to upgrade to access this page.</p>
            <button 
                onClick={() => openModal("upgrade")}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-md"
            >
                Upgrade Now
            </button>
        </div>
    );
  }

  return <Outlet />;
}
