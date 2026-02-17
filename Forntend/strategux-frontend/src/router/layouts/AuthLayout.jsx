import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-2 bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            Strategux AI
          </h1>
          <p className="text-muted-foreground">
            The future of startup analysis & investment
          </p>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
