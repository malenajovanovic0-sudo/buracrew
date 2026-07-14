import React from "react";
import {
  UserSearch,
  Compass,
  ClipboardList,
  MessageSquare,
  Home,
  Users,
  Briefcase,
} from "lucide-react";
import SidebarNavItem from "./SidebarNavItem";

interface CharterNavigationProps {
  isSidebarOpen: boolean;
  handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const CharterNavigation = ({
  isSidebarOpen,
  handleLinkClick,
}: CharterNavigationProps) => {
  return (
    <>
      <SidebarNavItem
        path="/dashboard/charter?tab=overview"
        icon={Home}
        label="Overview"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      <SidebarNavItem
        path="/dashboard/charter?tab=browse-skippers"
        icon={UserSearch}
        label="Browse Skippers"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      <SidebarNavItem
        path="/dashboard/charter?tab=matching-system"
        icon={Compass}
        label="Matching System"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      <SidebarNavItem
        path="/dashboard/charter?tab=manage-bookings"
        icon={ClipboardList}
        label="Manage Bookings"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      <SidebarNavItem
        path="/dashboard/charter?tab=messages"
        icon={MessageSquare}
        label="Messages"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />
    </>
  );
};

export default CharterNavigation;
