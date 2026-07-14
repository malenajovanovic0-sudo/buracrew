import React, { useState, useMemo } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RouteEntry } from "./types";
import {
  Calendar,
  Navigation,
  Route as RouteIcon,
  Clock,
  Cloud,
  FileText,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface RoutesListProps {
  routes: RouteEntry[];
  tripName: string;
  onDeleteRoute?: (
    routeId: string,
    tripId?: string,
    onSuccess?: () => void
  ) => Promise<boolean | void>;
  readOnly?: boolean;
}

const RoutesList = ({ routes, tripName, onDeleteRoute, readOnly = false }: RoutesListProps) => {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((openId) => openId !== id);
      }
      return [...prev, id];
    });
  };

  const sortedRoutes = useMemo(
    () => [...routes].sort((a, b) => a.day - b.day),
    [routes]
  );

  return (
    <Card className="h-full max-h-[70vh] flex flex-col rounded-2xl">
      <CardHeader>
        <CardTitle className="text-lg">Routes for {tripName}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto pr-2">
        <div className="flex flex-col gap-4">
          {sortedRoutes.map((route) => {

            const id = String(route.id);
            const isOpen = expandedIds.includes(id);

            return (
              <div key={id} className="space-y-3 w-full">
                <button
                  type="button"
                  onClick={() => toggleExpand(id)}
                  aria-expanded={isOpen}
                  aria-controls={`route-panel-${id}`}
                  className={`
                      flex w-full items-center justify-between
                      rounded-2xl border bg-white
                      px-4 py-3
                      hover:bg-muted/60 transition
                    `}
                >
                  <span className="font-medium">Day {route.day}</span>
                  <svg
                    className={`h-4 w-4 transition-transform 
                      ${isOpen ? "rotate-180" : "rotate-0"}
                      `}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {isOpen && (
                  <div
                    id={`route-panel-${id}`}
                    role="region"
                    aria-label={`Route details for day ${route.day}`}
                    className="w-full rounded-2xl border bg-white p-5"
                  >
                    <div className="text-sm space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-start gap-3">
                          <Navigation className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <h3 className="font-medium">Route</h3>
                            <p>{route.departurePort ?? "-"} to {route.arrivalPort ?? "-"}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <Calendar className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <h3 className="font-medium">Date</h3>
                            <p>{route.date ? format(route.date, "MMMM d, yyyy") : "-"}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <RouteIcon className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <h3 className="font-medium">Distance</h3>
                            <p>{route.nauticalMiles ?? "-"} nautical miles</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <Clock className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <h3 className="font-medium">Engine Hours</h3>
                            <p>{route.engineHours ?? "-"} hours</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <Cloud className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <h3 className="font-medium">Weather</h3>
                            <p>{route.weather || "No weather information recorded"}</p>
                          </div>
                        </div>

                        {route.remarks && (
                          <div className="flex items-start gap-3">
                            <FileText className="h-5 w-5 text-primary mt-0.5" />
                            <div>
                              <h3 className="font-medium">Remarks</h3>
                              <p>{route.remarks}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {!readOnly && (
                        <div className="pt-2">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="destructive">Delete Route</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete
                                  this route from your trip log.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  onClick={async (e) => {
                                    e.preventDefault();
                                    if (!onDeleteRoute) return;
                                    // closes the panel
                                    setExpandedIds((prev) => prev.filter((openId) => openId !== id));
                                    // actually delete from backend
                                    try {
                                      await onDeleteRoute(id, route.tripId);
                                    } catch (err) {
                                      console.error("failed to delete route", err);
                                    }
                                  }}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {sortedRoutes.length === 0 && (
            <p className="text-muted-foreground py-6 w-full text-center">
              {readOnly ? "No routes recorded yet." : "No routes recorded yet. Click \"Add Route\" to log your daily sailing routes."}
            </p>
          )}
        </div>

      </CardContent>
    </Card>



  );
};

export default RoutesList;
