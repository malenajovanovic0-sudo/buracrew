// @ts-nocheck

import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, addDays } from "date-fns";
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
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Trip } from "./types";
import { VesselType } from "@/types";

// Form schema for validation
const tripSchema = z.object({
  name: z.string().min(2, { message: "Trip name is required" }),
  startDate: z.date({
    required_error: "Start date is required",
  }),
  endDate: z.date({
    required_error: "End date is required",
  }),
  startingMarina: z.string().min(2, { message: "Starting marina is required" }),
  endingMarina: z.string().min(2, { message: "Ending marina is required" }),
  vesselType: z.string().min(2, { message: "Vessel type is required" }),
  vesselName: z.string().min(2, { message: "Vessel name is required" }),
  vesselLength: z.coerce.number().min(1, { message: "Length must be greater than 0" }),
  booking: z.boolean().default(false),
});

export type TripFormValues = z.infer<typeof tripSchema>;

interface TripFormProps {
  onSubmit: (trip: Trip) => void;
  onCancel: () => void;
}

const TripForm = ({ onSubmit, onCancel }: TripFormProps) => {
  // Set up form with react-hook-form
  const form = useForm<TripFormValues>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      name: "",
      startDate: new Date(),
      endDate: addDays(new Date(), 7),
      startingMarina: "",
      endingMarina: "",
      vesselType: "",
      vesselName: "",
      vesselLength: undefined,
      booking: false,
    },
  });

  const [step, setStep] = React.useState<1 | 2>(1);

  const handleSubmit = (data: TripFormValues) => {
    const newTrip: Trip = {
      id: Date.now().toString(),
      name: data.name,
      startDate: data.startDate,
      endDate: data.endDate,
      startingMarina: data.startingMarina,
      endingMarina: data.endingMarina,
      vesselType: data.vesselType as VesselType,
      vesselName: data.vesselName,
      vesselLength: data.vesselLength,
      routes: [],
      totalNauticalMiles: 0,
      totalEngineHours: 0,
      booking: data.booking,
    };

    onSubmit(newTrip);
    form.reset();
    setStep(1);
  };

  const handleNext = async () => {
    const isValid = await form.trigger([
      "name",
      "startDate",
      "endDate",
      "startingMarina",
      "endingMarina",
    ]);
    if (isValid) {
      setStep(2);
    }
  };



  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 py-4">


        {step === 1 && (
          <>
            {/* Trip Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Trip Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Summer Croatia Charter 2023" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              {/* Start Date */}
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Start Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "pl-3 text-left font-normal",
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
                          disabled={(date) =>
                            date > new Date()
                          }
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* End Date */}
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>End Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "pl-3 text-left font-normal",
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
                          disabled={(date) =>
                            date > new Date() || date < form.getValues().startDate
                          }
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Starting Marina */}
              <FormField
                control={form.control}
                name="startingMarina"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Starting Marina</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. ACI Marina Split" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Ending Marina */}
              <FormField
                control={form.control}
                name="endingMarina"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ending Marina</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. ACI Marina Split" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </>
        )}



        {step === 2 && (
          <>
            {/* Vessel information */}
            <div className="grid grid-cols-3 gap-4">
              {/* Vessel Type */}
              <FormField
                control={form.control}
                name="vesselType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vessel Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select vessel type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Sailing Yacht">Sailing Yacht</SelectItem>
                        <SelectItem value="Catamaran">Catamaran</SelectItem>
                        <SelectItem value="Motor Yacht">Motor Yacht</SelectItem>
                        <SelectItem value="Power Catamaran">Power Catamaran</SelectItem>
                        <SelectItem value="Superyacht">Superyacht</SelectItem>
                        <SelectItem value="Gulet">Gulet</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Vessel Name */}
              <FormField
                control={form.control}
                name="vesselName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vessel Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Blue Horizon" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Vessel Length */}
              <FormField
                control={form.control}
                name="vesselLength"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vessel Length (feet)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 42" type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Booking Checkbox */}
            <FormField
              control={form.control}
              name="booking"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      This trip was booked through BuraCrew
                    </FormLabel>
                    <FormDescription>
                      Tick if the trip is done through BuraCrew (not personal). For verification purposes.
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </>
        )}



        <div className="flex justify-end gap-4 pt-2">
          <Button variant="outline" type="button" onClick={onCancel}>
            Cancel
          </Button>

          {step === 2 && (
            <Button variant="outline" type="button" onClick={() => setStep(1)}>
              Back
            </Button>
          )}

          {step === 1 ? (
            <Button type="button" onClick={handleNext}>
              Next
            </Button>
          ) : (
            <Button type="submit">
              Create Trip
            </Button>
          )}
        </div>

      </form>
    </Form >
  );
};

export default TripForm;
