import { Link, useNavigate } from "react-router-dom";
import { Bell, Menu, X, MessageSquare, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNotifications, type AppNotification } from "@/hooks/useNotifications";

import Logo from "@/assets/logo-white.png";

interface MobileHeaderProps {
  isMobileMenuOpen: boolean;
  toggleMobileMenu: () => void;
  handleLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const MobileHeader = ({
  isMobileMenuOpen,
  toggleMobileMenu,
  handleLinkClick,
}: MobileHeaderProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: notifications = [] } = useNotifications();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleNotificationClick = (notification: AppNotification) => {
    toast({
      title: notification.title,
      description: notification.description,
    });

    if (notification.type === "message") {
      if (user?.role === "skipper") {
        navigate("/dashboard/skipper?tab=messages");
      } else if (user?.role === "charter") {
        navigate("/dashboard/charter?tab=messages");
      }
    } else if (notification.type === "booking") {
      if (user?.role === "skipper") {
        navigate("/dashboard/skipper?tab=bookings");
      } else if (user?.role === "charter") {
        navigate("/dashboard/charter?tab=bookings");
      }
    }
  };

  return (
    <div className="flex h-16 items-center justify-between border-b bg-white px-4 md:hidden">
      <Link
        to="/"
        className="relative flex items-start"
        onClick={handleLinkClick}
      >
        <img
          src={Logo}
          alt="BuraCrew"
          className="block h-[120px] w-auto absolute top-0 left-0 -translate-y-14"
        />
        <span className="block h-full w-[140px] opacity-0 pointer-events-none" />
      </Link>


      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                  {unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-80 rounded-xl shadow-lg bg-white border border-gray-200 p-0"
            sideOffset={8}
          >
            <DropdownMenuLabel className="font-semibold text-navy-800 px-3 py-2">
              Notifications
            </DropdownMenuLabel>
            <div className="max-h-[70vh] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-3 px-4 text-center text-sm text-muted-foreground">
                  No new notifications
                </div>
              ) : (
                notifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className="flex items-start gap-3 px-3 py-2.5 cursor-pointer rounded-lg hover:bg-gray-50"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${notification.type === "message" ? "bg-blue-100 text-blue-600" : "bg-amber-100 text-amber-600"}`}>
                      {notification.type === "message" ? <MessageSquare className="h-4 w-4" /> : <CalendarCheck className="h-4 w-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium truncate">{notification.title}</span>
                        {!notification.read && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{notification.description}</p>
                      <span className="text-[11px] text-muted-foreground/70">{notification.time}</span>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="ghost" size="icon" onClick={toggleMobileMenu}>
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </div>
    </div>
  );
};

export default MobileHeader;
