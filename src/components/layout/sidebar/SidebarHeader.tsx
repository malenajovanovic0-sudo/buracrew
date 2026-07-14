import React from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/assets/logo-white.png";

interface SidebarHeaderProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const SidebarHeader = ({
  isSidebarOpen,
  toggleSidebar,
  handleLinkClick,
}: SidebarHeaderProps) => {
  return (
    <div className="relative flex h-16 items-center border-b px-4">
      <Link
        to="/"
        onClick={handleLinkClick}
        className={
          isSidebarOpen
            ? "absolute left-1/2 top-1/2 -translate-x-[56%] -translate-y-1/2"
            : "relative"
        }
      >

      </Link>
      <Button
        variant="ghost"
        size="icon"
        className={`ml-auto ${isSidebarOpen ? "" : "hidden"}`}
        onClick={toggleSidebar}
      >
        <X className="h-4 w-4" />
      </Button>
      <div
        className={`${isSidebarOpen ? "hidden" : "absolute left-4 top-1/2 -translate-y-1/2"}`}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
        >
          <Menu className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default SidebarHeader;
