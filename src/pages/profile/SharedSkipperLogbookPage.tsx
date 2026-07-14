import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getPublicTrips, getRoutes, getSkipperInfoById, getUserName } from "@/integrations/supabase/util/skipper";
import { Trip, VesselType } from "@/components/dashboard/skipper/logbook/types";
import { isMockSkipperId, mockSkipperTripsById } from "@/components/dashboard/mockSkipperLogbook";
import { mockCrewResults } from "@/components/dashboard/crew-search/mockData";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import LogbookStats from "@/components/dashboard/skipper/logbook/LogbookStats";
import TripsTable from "@/components/dashboard/skipper/logbook/TripsTable";
import TripDialog from "@/components/dashboard/skipper/logbook/TripDialog";
import { format } from "date-fns";

const SharedSkipperLogbookPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const isMock = isMockSkipperId(id);

  const { data: skipperInfo } = useQuery({
    queryKey: ["skipper-info", id],
    queryFn: () => getSkipperInfoById(id as string),
    enabled: !!id && !isMock,
  });

  const mockSkipperName = isMock
    ? mockCrewResults.find((c) => String(c.id) === id)?.name
    : undefined;

  const { data: skipperName } = useQuery({
    queryKey: ["skipper-name", id],
    queryFn: () => getUserName(id as string),
    enabled: !!id && !isMock,
    initialData: mockSkipperName,
  });

  const { data: trips = [], isLoading, error } = useQuery({
    queryKey: ["skipper-logbook", id],
    queryFn: async () => {
      if (!id) throw new Error("No skipper ID provided");

      if (isMock) {
        return mockSkipperTripsById[id] ?? [];
      }

      const tripData = await getPublicTrips(id);

      const formattedTrips = tripData.map((trip: any) => ({
        id: String(trip.id),
        name: trip.trip_name,
        startDate: new Date(trip.start_date),
        endDate: new Date(trip.end_date),
        startingMarina: trip.starting_marina,
        endingMarina: trip.ending_marina,
        vesselType: trip.vessel_type as VesselType,
        vesselName: trip.vessel_name,
        vesselLength: trip.vessel_length,
        booking: trip.booking || false,
        routes: [],
        totalNauticalMiles: 0,
        totalEngineHours: 0,
      }));

      const tripsWithRoutes = await Promise.all(
        formattedTrips.map(async (trip: any) => {
          try {
            const routeData = await getRoutes(trip.id);

            const formattedRoutes = routeData.map((route: any, index: number) => ({
              id: String(route.id),
              tripId: String(route.trip_id),
              day: index + 1,
              departurePort: route.start_port,
              arrivalPort: route.end_port,
              date: new Date(route.start_date),
              nauticalMiles: route.distance,
              engineHours: route.engine_hours,
              weather: route.weather,
              remarks: route.notes || "",
            }));

            const totalNauticalMiles = formattedRoutes.reduce(
              (sum: number, r: any) => sum + r.nauticalMiles,
              0
            );
            const totalEngineHours = formattedRoutes.reduce(
              (sum: number, r: any) => sum + r.engineHours,
              0
            );

            return {
              ...trip,
              routes: formattedRoutes,
              totalNauticalMiles,
              totalEngineHours,
            };
          } catch (error) {
            console.error(`Error fetching routes for trip ${trip.id}:`, error);
            return trip;
          }
        })
      );

      return tripsWithRoutes;
    },
    enabled: !!id,
  });

  const handleViewTrip = (tripId: string) => {
    const trip = trips.find((t: Trip) => t.id === tripId);
    if (trip) {
      setActiveTrip(trip);
      setIsDialogOpen(true);
    }
  };

  const displayName = skipperName ? `${skipperName}'s` : "Skipper's";

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <h2 className="text-2xl font-bold text-red-600 mb-2">Error</h2>
        <p className="text-muted-foreground mb-4">Could not load logbook details.</p>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-12">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10 px-4 py-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <Button
            variant="ghost"
            className="mb-4 pl-0 hover:bg-transparent hover:text-primary transition-colors -ml-2 text-muted-foreground"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Profile
          </Button>

          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              {displayName} Logbook
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Verified sailing experience and trips history
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-50 mb-4" />
            <p className="text-muted-foreground font-medium">Loading logbook...</p>
          </div>
        ) : (
          <>
            <LogbookStats trips={trips} />
            <TripsTable
              trips={trips}
              onViewTrip={handleViewTrip}
              onDeleteTrip={async () => false}
              readOnly={true}
              caption={`${displayName} logbook trips`}
            />
          </>
        )}
      </main>

      <TripDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        activeTrip={activeTrip}
        readOnly={true}
      />
    </div>
  );
};

export default SharedSkipperLogbookPage;
