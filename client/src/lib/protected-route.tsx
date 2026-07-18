import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Route, useLocation } from "wouter";
import { useEffect } from "react";

export function ProtectedRoute({
  path,
  component: Component,
  allowedRoles,
}: {
  path: string;
  component: () => React.JSX.Element;
  allowedRoles?: string[];
}) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/auth");
      return;
    }
    if (!isLoading && user && allowedRoles && !allowedRoles.includes(user.role)) {
      setLocation("/dashboard/simple-quotes");
    }
  }, [user, isLoading, setLocation]);

  return (
    <Route path={path}>
      {() => {
        if (isLoading) {
          return (
            <div className="flex items-center justify-center min-h-screen">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          );
        }
        if (!user) return null;
        if (allowedRoles && !allowedRoles.includes(user.role)) return null;
        return <Component />;
      }}
    </Route>
  );
}
