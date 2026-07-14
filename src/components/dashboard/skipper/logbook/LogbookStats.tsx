
import React from "react";
import { Anchor, Ship, Route, Calendar } from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Trip } from "./types";

interface LogbookStatsProps {
  trips: Trip[];
}

const LogbookStats = ({ trips }: LogbookStatsProps) => {
  // Calculate total nautical miles across all trips
  const totalMiles = trips.reduce((sum, trip) => 
    sum + (trip.totalNauticalMiles ?? 0), 0);

  // Calculate total routes in trips
  const totalRoutes = trips.reduce((sum, trip) => 
    sum + trip.routes.length, 0);

  return (
    <div className="grid gap-5 md:grid-cols-4">
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Total Trips
          </CardTitle>
          <Calendar className="h-4 w-4 text-orange" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{trips.length}</div>
          <p className="text-xs text-muted-foreground">
            Sailing adventures
          </p>
        </CardContent>
      </Card>
      
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Total Routes
          </CardTitle>
          <Route className="h-4 w-4 text-orange" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{totalRoutes}</div>
          <p className="text-xs text-muted-foreground">
            Daily sailing routes
          </p>
        </CardContent>
      </Card>
      
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Total Nautical Miles
          </CardTitle>
          <Anchor className="h-4 w-4 text-orange" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{totalMiles} nm</div>
          <p className="text-xs text-muted-foreground">
            Lifetime distance logged
          </p>
        </CardContent>
      </Card>
      
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Recent Vessel
          </CardTitle>
          <Ship className="h-4 w-4 text-orange" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">
            {trips.length > 0 ? trips[0].vesselName : "None"}
          </div>
          <p className="text-xs text-muted-foreground">
            {trips.length > 0 ? `${trips[0].vesselType}, ${trips[0].vesselLength}ft` : "No vessels logged"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default LogbookStats;
