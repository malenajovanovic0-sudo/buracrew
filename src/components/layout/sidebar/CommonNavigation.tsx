
import React from "react";
import { Link } from "react-router-dom";
import { User, LifeBuoy, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import SidebarNavItem from "./SidebarNavItem";

interface CommonNavigationProps {
  isSidebarOpen: boolean;
  handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  handleLogout: () => void;
}

const CommonNavigation = ({
  isSidebarOpen,
  handleLinkClick,
  handleLogout
}: CommonNavigationProps) => {
  return (
    <>
      <SidebarNavItem
        path="/profile"
        icon={User}
        label="Profile"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      <SidebarNavItem
        path="/dashboard/settings"
        icon={Settings}
        label="Settings"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />

      {isSidebarOpen ? (
        <Link
          to="#"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100 text-red-500"
          onClick={(e) => {
            e.preventDefault();
            handleLogout();
          }}
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </Link>
      ) : (
        <Link
          to="#"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100 text-red-500"
          onClick={(e) => {
            e.preventDefault();
            handleLogout();
          }}
        >
          <LogOut className="h-5 w-5" />
        </Link>
      )}
    </>
  );
};

export default CommonNavigation;
