import { useEffect, useState, ReactNode } from "react";
import { subscribeToMaintenanceStatus } from "@/lib/maintenanceService";
import { useAuth } from "@/contexts/AuthContext";
import MaintenancePage from "@/pages/MaintenancePage";
import { Loader } from "@/components/ui/loader";

interface MaintenanceGuardProps {
  children: ReactNode;
}

export function MaintenanceGuard({ children }: MaintenanceGuardProps) {
  const [isMaintenanceActive, setIsMaintenanceActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const { userProfile } = useAuth();

  useEffect(() => {
    // Subscribe to real-time maintenance status
    const unsubscribe = subscribeToMaintenanceStatus((status) => {
      // If user is admin/founder, bypass maintenance mode
      if (
        userProfile?.role === "admin" ||
        userProfile?.role === "founder" ||
        userProfile?.role === "support"
      ) {
        setIsMaintenanceActive(false);
      } else {
        setIsMaintenanceActive(status.enabled);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile?.role]);

  if (loading) {
    return <Loader text="Loading" />;
  }

  if (isMaintenanceActive) {
    return <MaintenancePage />;
  }

  return <>{children}</>;
}
