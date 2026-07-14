
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { LucideIcon } from "lucide-react";
import { useNavigationHelpers } from "./useNavigationHelpers";

interface SidebarNavItemProps {
  path: string;
  icon: LucideIcon;
  label: string;
  isSidebarOpen: boolean;
  handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const SidebarNavItem = ({ 
  path, 
  icon: Icon, 
  label, 
  isSidebarOpen, 
  handleLinkClick 
}: SidebarNavItemProps) => {
  const { isLinkActive } = useNavigationHelpers();
  const navigate = useNavigate();
  
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Prevent default only if not opening in new tab
    if (!(e.ctrlKey || e.metaKey || e.button === 1)) {
      e.preventDefault();
      
      // Navigate programmatically to preserve any query parameters
      navigate(path);
    }
    
    // Still call the parent handler for mobile menu closing, etc.
    handleLinkClick(e);
  };
  
  return (
    <Link
      to={path}
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
        isLinkActive(path) ? 
          "bg-gray-100 text-ocean-600" : 
          "hover:bg-gray-100"
      }`}
      onClick={handleNavClick}
    >
      <Icon className="h-5 w-5" />
      {isSidebarOpen && <span>{label}</span>}
    </Link>
  );
};

export default SidebarNavItem;
