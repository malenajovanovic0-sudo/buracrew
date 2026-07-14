import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import SkipperDashboardTabs from "@/components/dashboard/skipper/SkipperDashboardTabs";
import { useEffect } from "react";
import { AvailabilityProvider } from "@/contexts/AvailabilityContext";
import { LogbookProvider } from "@/contexts/LogbookContext";
import { toast } from "sonner";

const SkipperDashboard = () => {
  const { user } = useAuth();

  // Use an effect for showing the toast only
  useEffect(() => {
    console.log("SkipperDashboard mounted, user data:", user);

    // Show a toast about the new logbook feature only the first time in this browser tab/session
    if (!sessionStorage.getItem("logbookToastShown")) {
      toast.info("New feature: Maritime Logbook", {
        description:
          "Track your voyages and build a certified record of your experience. Every trip should be logged for certification purposes.",
        duration: 3000,
      });
      sessionStorage.setItem("logbookToastShown", "true");
    }
  }, []); // Empty dependency array ensures this only runs once

  // Add another effect to log when user data changes
  useEffect(() => {
    // console.log("SkipperDashboard user data updated:", user);
  }, [user]);

  if (!user) {
    return null;
  }

  return (
    <DashboardLayout>
      <LogbookProvider>
        <AvailabilityProvider>
          <div className="flex-1 space-y-6 p-8 pt-6">
            <SkipperDashboardTabs />
          </div>
        </AvailabilityProvider>
      </LogbookProvider>
    </DashboardLayout>
  );
};

export default SkipperDashboard;
