import { LayoutDashboard, Users, PieChart, ShieldAlert, Award, FileText, Settings, UserCircle, LogOut } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";
import { cn } from "../../lib/utils";

export default function Sidebar() {
  const { pathname } = useLocation();
  const { user, logout } = useAuthStore();
  const role = user?.role || "founder"; // Default to founder if not set

  const navItems = {
    founder: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/founder/dashboard" },
      { icon: FileText, label: "Analyze Startup", href: "/founder/analyze" },
      { icon: Award, label: "Capability Analysis", href: "/founder/capability" },
    ],
    investor: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/investor/dashboard" },
      { icon: Users, label: "Startup Matches", href: "/investor/matches" },
      { icon: PieChart, label: "My Portfolio", href: "/portfolio" },
      { icon: Award, label: "Why Invest?", href: "/investor/why-invest" },
    ],
    admin: [
      { icon: ShieldAlert, label: "Admin Overview", href: "/admin/dashboard" },
      { icon: Users, label: "User Management", href: "/admin/users" },
      { icon: Settings, label: "Job & Services", href: "/admin/services" },
    ],
  };

  const currentNav = navItems[role] || [];

  return (
    <div className="flex flex-col h-screen w-64 bg-card border-r">
      <div className="p-6 border-b">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
          Strategux AI
        </h1>
        <p className="text-xs text-muted-foreground mt-1 font-medium capitalize">
          {role} Workspace
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {currentNav.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t space-y-2">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <UserCircle className="w-5 h-5" />
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.email}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.tier} Plan</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-md transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );
}
