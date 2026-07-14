
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, MessageSquare, CalendarCheck } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";

import { useToast } from "@/hooks/use-toast";
import { useNotifications, type AppNotification } from "@/hooks/useNotifications";
import Logo from "@/assets/logo-white.png";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getProfilePhotoUrl } from "@/integrations/supabase/util/skipper.ts";



interface DesktopHeaderProps {
  user: any;
  isSkipper: boolean;
  isCharter: boolean;
  handleLogout: () => void;
}

const DesktopHeader = ({ user, isSkipper, isCharter }: DesktopHeaderProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    // console.log("DesktopHeader rendering with user:", user);
  }, [user]);

  const { data: notifications = [] } = useNotifications();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleNotificationClick = (notification: AppNotification) => {
    toast({
      title: notification.title,
      description: notification.description,
    });

    if (notification.type === "message") {
      if (isSkipper) {
        navigate("/dashboard/skipper?tab=messages");
      } else if (isCharter) {
        navigate("/dashboard/charter?tab=messages");
      }
    } else if (notification.type === "booking") {
      if (isSkipper) {
        navigate("/dashboard/skipper?tab=bookings");
      } else if (isCharter) {
        navigate("/dashboard/charter?tab=bookings");
      }
    }
  };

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
    <header className="sticky top-0 z-20 hidden md:flex h-16 border-b bg-white">
      <div className="w-full flex items-center gap-4 px-6 md:px-10">
        <Link
          to="/"
          className="relative h-full select-none block"
        >
          <img
            src={Logo}
            alt="BuraCrew"
            className="absolute top-0 left-0 -translate-x-6 -translate-y-6 h-[120px] w-auto block"
            draggable={false}
          />
          <span className="block w-[140px] h-full opacity-0 pointer-events-none" />
        </Link>
        <div className="ml-auto flex items-center gap-4">
          {/* Notifications */}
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
                  <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 rounded-xl p-0">
              <DropdownMenuLabel className="px-3 py-2">Notifications</DropdownMenuLabel>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-3 px-4 text-center text-sm text-muted-foreground">
                    No new notifications
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <DropdownMenuItem
                      key={notification.id}
                      className="flex items-start gap-3 px-3 py-2.5 cursor-pointer rounded-lg"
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

          {/* Profile avatar */}
          <Link to="/profile">
            <Avatar className="h-8 w-8 cursor-pointer">
              <AvatarImage src={profilePhotoUrl || undefined} alt={user?.name || "User"} />
              <AvatarFallback>
                {user?.name?.charAt(0) || user?.email?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>

      </div>
    </header>
  );
};

export default DesktopHeader;
