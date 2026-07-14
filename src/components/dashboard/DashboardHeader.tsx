import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@/types";
import { useEffect } from "react";

interface DashboardHeaderProps {
  user: User;
}

const DashboardHeader = ({ user }: DashboardHeaderProps) => {
  useEffect(() => {
    // console.log("DashboardHeader rendering with user:", user);
  }, [user]);

  return (
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Welcome, {user.name}
        </h2>
        <p className="text-muted-foreground">
          Manage your vessel bookings and find qualified crew with BuraCrew.
        </p>
      </div>
      <Avatar className="h-10 w-10 ring-1 ring-gray-100">
        <AvatarImage src={user.avatar} alt={user.name} />
        <AvatarFallback>
          {user.name.substring(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
    </div>
  );
};

export default DashboardHeader;
