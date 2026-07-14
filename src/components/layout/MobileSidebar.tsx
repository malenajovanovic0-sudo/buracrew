
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import SkipperNavigation from "./sidebar/SkipperNavigation";
import CharterNavigation from "./sidebar/CharterNavigation";
import { getProfilePhotoUrl } from "@/integrations/supabase/util/skipper";

interface MobileSidebarProps {
  user: any;
  isSkipper: boolean;
  isCharter: boolean;
  handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  setIsMobileMenuOpen: (value: boolean) => void;
  handleLogout: () => void;
}

const MobileSidebar = ({
  user,
  isSkipper,
  isCharter,
  handleLinkClick,
  setIsMobileMenuOpen,
  handleLogout,
}: MobileSidebarProps) => {
  // Handler for mobile navigation
  const handleMobileNavigation = (e: React.MouseEvent<HTMLAnchorElement>) => {
    handleLinkClick(e);
    setIsMobileMenuOpen(false);
  };
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPhoto() {
      if (!user?.id) {
        setProfilePhotoUrl(null);
        return;
      }

      const url = await getProfilePhotoUrl(user.id);
      if (isMounted) {
        setProfilePhotoUrl(url);
      }
    }

    loadPhoto();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);


  return (
    <div className="fixed inset-0 top-16 z-50 flex flex-col bg-white p-4 md:hidden">
      <div className="flex items-center gap-3 border-b pb-4">
        <Link
          to="/profile"
          onClick={handleMobileNavigation}
        >
          <Avatar>
            <AvatarImage
              src={profilePhotoUrl || user?.avatar || ""}
              alt={user?.name || "User"}
            />
            <AvatarFallback>
              {user?.name
                ? user.name.substring(0, 2).toUpperCase()
                : "U"}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div>
          <p className="font-medium">{user.name}</p>
          <p className="text-sm text-muted-foreground">
            {isSkipper ? "Skipper" : isCharter ? "Charter" : "Admin"}
          </p>
        </div>
      </div>

      <nav className="mt-4 flex flex-col gap-2">
        {isSkipper && (
          <SkipperNavigation
            isSidebarOpen={true}
            handleLinkClick={handleMobileNavigation}
          />
        )}

        {isCharter && (
          <CharterNavigation
            isSidebarOpen={true}
            handleLinkClick={handleMobileNavigation}
          />
        )}

        <Link
          to="/profile"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100"
          onClick={handleMobileNavigation}
        >
          <User className="h-5 w-5" />
          Profile
        </Link>

        <Link
          to={isSkipper ? "/dashboard/skipper?tab=settings" : "/settings"}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100"
          onClick={handleMobileNavigation}
        >
          <Settings className="h-5 w-5" />
          Settings
        </Link>

        <Button
          variant="ghost"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium justify-start hover:bg-gray-100"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          Logout
        </Button>
      </nav>
    </div>
  );
};

export default MobileSidebar;
