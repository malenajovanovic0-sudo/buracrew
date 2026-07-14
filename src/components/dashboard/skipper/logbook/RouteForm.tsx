import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { RouteEntry } from "./types";

// Form schema for validation
const routeSchema = z.object({
  date: z.date({
    required_error: "Date is required",
  }),
  departurePort: z.string().min(2, { message: "Departure port is required" }),
  arrivalPort: z.string().min(2, { message: "Arrival port is required" }),
  nauticalMiles: z.coerce
    .number()
    .min(0.1, { message: "Distance must be greater than 0" }),
  engineHours: z.coerce
    .number()
    .min(0, { message: "Engine hours must be 0 or greater" }),
  weather: z.string().min(2, { message: "Weather conditions are required" }),
  remarks: z.string().optional(),
});

export type RouteFormValues = z.infer<typeof routeSchema>;

interface RouteFormProps {
  tripId: string;
  existingRoutes: RouteEntry[];
  onSubmit: (route: RouteEntry) => void;
  onCancel: () => void;
}

const RouteForm = ({
  tripId,
  existingRoutes,
  onSubmit,
  onCancel,
}: RouteFormProps) => {
  // Calculate the next day number
  const nextDay =
    existingRoutes.length > 0
      ? Math.max(...existingRoutes.map((r) => r.day)) + 1
      : 1;

  // Set up form with react-hook-form
  const form = useForm<RouteFormValues>({
    resolver: zodResolver(routeSchema),
    defaultValues: {
      date: new Date(),
      departurePort: "",
      arrivalPort: "",
      nauticalMiles: 0, // Initialize with 0 instead of undefined
      engineHours: 0,
      weather: "",
      remarks: "",
    },
  });

  const handleSubmit = (data: RouteFormValues) => {
    // Create new route entry
    const newRoute: RouteEntry = {
      id: `route-${Date.now()}`,
      tripId: tripId, // Add the tripId from props
      day: nextDay,
      date: data.date,
      departurePort: data.departurePort,
      arrivalPort: data.arrivalPort,
      nauticalMiles: data.nauticalMiles,
      engineHours: data.engineHours,
      weather: data.weather,
      remarks: data.remarks || "",
    };

    // Pass to parent component
    onSubmit(newRoute);


    // Reset form
    form.reset();
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-4 py-4"
      >
        <div className="grid grid-cols-2 gap-4">
          {/* Date picker */}
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date (Day {nextDay})</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Select date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date > new Date()}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Weather */}
          <FormField
            control={form.control}
            name="weather"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Weather Conditions</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Sunny, Wind 10-15 knots"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Departure Port */}
          <FormField
            control={form.control}
            name="departurePort"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Departure Port</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Hvar, Croatia" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Arrival Port */}
          <FormField
            control={form.control}
            name="arrivalPort"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Arrival Port</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Vis, Croatia" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Nautical Miles */}
          <FormField
            control={form.control}
            name="nauticalMiles"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Distance (nautical miles)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. 35"
                    type="number"
                    step="0.1"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Engine Hours */}
          <FormField
            control={form.control}
            name="engineHours"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Engine Hours</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. 2.5"
                    type="number"
                    step="0.1"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Remarks */}
        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Remarks & Notes</FormLabel>
              <FormControl>
                <Input
                  placeholder="Additional details about this day's journey"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-4">
          <Button variant="outline" type="button" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">Log Route</Button>
        </div>
      </form>
    </Form>
  );
};

export default RouteForm;
