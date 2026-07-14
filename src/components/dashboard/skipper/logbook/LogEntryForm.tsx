// @ts-nocheck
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
import { LogEntry } from "./types";

// Form schema for validation
const logEntrySchema = z.object({
  date: z.date({
    required_error: "Date is required",
  }),
  departurePort: z.string().min(2, { message: "Departure port is required" }),
  arrivalPort: z.string().min(2, { message: "Arrival port is required" }),
  nauticalMiles: z.coerce
    .number()
    .min(0.1, { message: "Distance must be greater than 0" }),
  vesselType: z.string().min(2, { message: "Vessel type is required" }),
  vesselName: z.string().min(2, { message: "Vessel name is required" }),
  vesselLength: z.coerce
    .number()
    .min(1, { message: "Length must be greater than 0" }),
  engineHours: z.coerce
    .number()
    .min(0, { message: "Engine hours must be 0 or greater" }),
  weather: z.string().min(2, { message: "Weather conditions are required" }),
  remarks: z.string().optional(),
});

export type LogEntryFormValues = z.infer<typeof logEntrySchema>;

interface LogEntryFormProps {
  onSubmit: (entry: LogEntry) => void;
  onCancel: () => void;
}

const LogEntryForm = ({ onSubmit, onCancel }: LogEntryFormProps) => {
  // Set up form with react-hook-form
  const form = useForm<LogEntryFormValues>({
    resolver: zodResolver(logEntrySchema),
    defaultValues: {
      date: new Date(),
      departurePort: "",
      arrivalPort: "",
      nauticalMiles: undefined,
      vesselType: "",
      vesselName: "",
      vesselLength: undefined,
      engineHours: 0,
      weather: "",
      remarks: "",
    },
  });

  const handleSubmit = (data: LogEntryFormValues) => {
    // Create new log entry with all required fields
    const newEntry: LogEntry = {
      id: Date.now().toString(),
      date: data.date,
      departurePort: data.departurePort,
      arrivalPort: data.arrivalPort,
      nauticalMiles: data.nauticalMiles,
      vesselType: data.vesselType,
      vesselName: data.vesselName,
      vesselLength: data.vesselLength,
      engineHours: data.engineHours,
      weather: data.weather,
      remarks: data.remarks || "", // Ensure remarks is a string even if undefined
    };

    // Pass to parent component
    onSubmit(newEntry);

    // Show success message
    toast.success("Voyage logged successfully!", {
      description: `${data.departurePort} to ${data.arrivalPort} (${data.nauticalMiles} nm)`,
    });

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
              <FormItem className="flex flex-col">
                <FormLabel>Date of Voyage</FormLabel>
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
                    <SelectItem value="Power Catamaran">
                      Power Catamaran
                    </SelectItem>
                    <SelectItem value="Superyacht">Superyacht</SelectItem>
                    <SelectItem value="Gulet">Gulet</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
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

        <div className="grid grid-cols-2 gap-4">
          {/* Departure Port */}
          <FormField
            control={form.control}
            name="departurePort"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Departure Port</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Split, Croatia" {...field} />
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
                  <Input placeholder="e.g. Hvar, Croatia" {...field} />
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

        {/* Weather */}
        <FormField
          control={form.control}
          name="weather"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Weather Conditions</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Sunny, Wind 10-15 knots" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Remarks */}
        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Remarks & Notes</FormLabel>
              <FormControl>
                <Input
                  placeholder="Additional details about the voyage"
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
          <Button type="submit">Log Voyage</Button>
        </div>
      </form>
    </Form>
  );
};

export default LogEntryForm;
