import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import SkipperOverviewTab from "./SkipperOverviewTab";
import BookingsTabContent from "./BookingsTabContent";
import CalendarTabContent from "./CalendarTabContent";
import MessagesTabContent from "./MessagesTabContent";
import LogbookTabContent from "./LogbookTabContent";
import SettingsTabContent from "./SettingsTabContent";
import TabContentWrapper from "./TabContentWrapper";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import WelcomeHeader from "@/components/dashboard/skipper/WelcomeHeader";


const SkipperDashboardTabs = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  // Parse the tab from URL query params when component mounts or URL changes
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get("tab");

    if (
      tabParam &&
      [
        "overview",
        "calendar",
        "bookings",
        "logbook",
        "messages",
        "settings",
      ].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
  }, [location.search]);

  // Update URL when tab changes
  const handleTabChange = (value: string) => {
    setActiveTab(value);

    // Update URL with tab query parameter
    navigate(`/dashboard/skipper?tab=${value}`, { replace: true });
  };

  // Return null if user is not authenticated
  if (!user) return null;

  return (
    <Tabs
      value={activeTab}
      onValueChange={handleTabChange}
      className="space-y-6"
    >
      <div className="overflow-x-auto pb-2 -mx-4 px-4">
        <TabsList className="hidden">
          <TabsTrigger
            value="overview"
            className="whitespace-nowrap px-2 sm:px-4 text-xs sm:text-sm flex-shrink-0"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="calendar"
            className="whitespace-nowrap px-2 sm:px-4 text-xs sm:text-sm flex-shrink-0"
          >
            Calendar
          </TabsTrigger>
          <TabsTrigger
            value="bookings"
            className="whitespace-nowrap px-2 sm:px-4 text-xs sm:text-sm flex-shrink-0"
          >
            Bookings
          </TabsTrigger>
          <TabsTrigger
            value="logbook"
            className="whitespace-nowrap px-2 sm:px-4 text-xs sm:text-sm flex-shrink-0"
          >
            Logbook
          </TabsTrigger>
          <TabsTrigger
            value="messages"
            className="whitespace-nowrap px-2 sm:px-4 text-xs sm:text-sm flex-shrink-0"
          >
            Messages
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="whitespace-nowrap px-2 sm:px-4 text-xs sm:text-sm flex-shrink-0"
          >
            Settings
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="overview" className="space-y-6">
        <WelcomeHeader user={user} />
        <SkipperOverviewTab />
      </TabsContent>

      <TabsContent value="calendar">
        <CalendarTabContent />
      </TabsContent>

      <TabsContent value="bookings">
        <BookingsTabContent />
      </TabsContent>

      <TabsContent value="logbook">
        <LogbookTabContent />
      </TabsContent>

      <TabsContent value="messages">
        <MessagesTabContent />
      </TabsContent>

      <TabsContent value="settings">
        <SettingsTabContent />
      </TabsContent>
    </Tabs>
  );
};

export default SkipperDashboardTabs;
