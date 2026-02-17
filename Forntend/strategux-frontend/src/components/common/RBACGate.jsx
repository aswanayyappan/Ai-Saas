import { useAuthStore } from "../../store/auth.store";
import { useUIStore } from "../../store/ui.store";

export default function RBACGate({ children, role, premium = false }) {
  const { user } = useAuthStore();
  const { openModal } = useUIStore();

  if (!user) return null;

  // Check role
  if (role && user.role !== role) {
    return null; // Or render a fallback/forbidden message
  }

  // Check premium
  if (premium && user.tier !== "premium") {
    return (
      <div className="p-6 border rounded-lg bg-muted/50 text-center">
        <h3 className="text-lg font-semibold mb-2">Premium Feature</h3>
        <p className="text-muted-foreground mb-4">
          Upgrade your plan to access this exclusive feature.
        </p>
        <button
          onClick={() => openModal("upgrade")}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90"
        >
          Upgrade Now
        </button>
      </div>
    );
  }

  return children;
}
