
import React from "react";
import { Calendar, Ship, MessageSquare, Home, BookOpen, Settings, CalendarCheck } from "lucide-react";
import SidebarNavItem from "./SidebarNavItem";

interface SkipperNavigationProps {
  isSidebarOpen: boolean;
  handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const SkipperNavigation = ({ isSidebarOpen, handleLinkClick }: SkipperNavigationProps) => {
  return (
    <>
      <SidebarNavItem
        path="/dashboard/skipper?tab=overview"
        icon={Home}
        label="Overview"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      <SidebarNavItem
        path="/dashboard/skipper?tab=calendar"
        icon={Calendar}
        label="Availability"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      <SidebarNavItem
        path="/dashboard/skipper?tab=bookings"
        icon={CalendarCheck}
        label="Bookings"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      <SidebarNavItem
        path="/dashboard/skipper?tab=logbook"
        icon={BookOpen}
        label="Logbook"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      <SidebarNavItem
        path="/dashboard/skipper?tab=messages"
        icon={MessageSquare}
        label="Messages"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />


    </>
  );
};

export default SkipperNavigation;
