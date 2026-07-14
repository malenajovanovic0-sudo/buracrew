
import React from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard, LogOut } from "lucide-react";
import SidebarHeader from "./sidebar/SidebarHeader";
import SkipperNavigation from "./sidebar/SkipperNavigation";
import CharterNavigation from "./sidebar/CharterNavigation";
import AdminNavigation from "./sidebar/AdminNavigation";
import CommonNavigation from "./sidebar/CommonNavigation";

interface DesktopSidebarProps {
  user: any;
  isSkipper: boolean;
  isCharter: boolean;
  isAdmin: boolean;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  handleLogout: () => void;
}

const DesktopSidebar = ({
  user,
  isSkipper,
  isCharter,
  isAdmin,
  isSidebarOpen,
  toggleSidebar,
  handleLinkClick,
  handleLogout,
}: DesktopSidebarProps) => {
  return (
    <aside className={`bg-white ${isSidebarOpen ? "w-64" : "w-[78px]"} border-r transition-all duration-300 ease-in-out hidden md:block`}>
      <SidebarHeader 
        isSidebarOpen={isSidebarOpen} 
        toggleSidebar={toggleSidebar} 
        handleLinkClick={handleLinkClick} 
      />

      <div className="px-3 py-4">
        <nav className="flex flex-col gap-1">
          {/* Role-specific navigation links */}
          {isSkipper && (
            <SkipperNavigation 
              isSidebarOpen={isSidebarOpen} 
              handleLinkClick={handleLinkClick} 
            />
          )}

          {isCharter && (
            <CharterNavigation 
              isSidebarOpen={isSidebarOpen} 
              handleLinkClick={handleLinkClick} 
            />
          )}

          {isAdmin && (
            <AdminNavigation 
              isSidebarOpen={isSidebarOpen} 
              handleLinkClick={handleLinkClick} 
            />
          )}

          <div className="mt-6 mb-2 border-t pt-4"></div>

          {/* Common navigation items */}
          <CommonNavigation 
            isSidebarOpen={isSidebarOpen} 
            handleLinkClick={handleLinkClick} 
            handleLogout={handleLogout}
          />
        </nav>
      </div>
    </aside>
  );
};

export default DesktopSidebar;
