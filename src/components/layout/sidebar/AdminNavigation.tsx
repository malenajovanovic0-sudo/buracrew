import React from "react";
import { LayoutDashboard, Users, Ship } from "lucide-react";
import SidebarNavItem from "./SidebarNavItem";

interface AdminNavigationProps {
  isSidebarOpen: boolean;
  handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const AdminNavigation = ({
  isSidebarOpen,
  handleLinkClick,
}: AdminNavigationProps) => {
  return (
    <>
      <SidebarNavItem
        path="/dashboard/admin"
        icon={LayoutDashboard}
        label="Dashboard"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />
      {/* <SidebarNavItem
        path="/admin/users"
        icon={Users}
        label="User Management"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      /> */}
      <SidebarNavItem
        path="/admin/bookings"
        icon={Ship}
        label="Bookings"
        isSidebarOpen={isSidebarOpen}
        handleLinkClick={handleLinkClick}
      />
    </>
  );
};

export default AdminNavigation;
