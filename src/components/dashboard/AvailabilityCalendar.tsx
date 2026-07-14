import { useState, useEffect } from "react";
import { toast } from "sonner";
import { DateRange } from "react-day-picker";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/contexts/AuthContext";
import { isBefore } from "date-fns";
import { getSkipperInfoById } from "@/integrations/supabase/util/skipper";
import { useMemo } from "react";
import CalendarGuide from "./availability/CalendarGuide";
import CalendarLegend from "./availability/CalendarLegend";
import CalendarDisplay from "./availability/CalendarDisplay";
import UnavailableDateRangesList from "./availability/UnavailableDateRangesList";
import CalendarActionButtons from "./availability/CalendarActionButtons";

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const toYMD = (d: Date) => {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = (d.getDate()).toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const daysBetween = (from: Date, to: Date) => {
  const out: Date[] = [];
  const d = new Date(from);
  while (d <= to) {
    out.push(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setDate(d.getDate() + 1);
  }
  return out;
};

const AvailabilityCalendar = () => {
  const { user, updateProfile } = useAuth();
  const [unavailableDates, setUnavailableDates] = useState<Date[]>([]);
  const [initialDate, setInitialDate] = useState<Date | null>(null);
  const [rangeStart, setRangeStart] = useState<Date | null>(null);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
  const [selectionState, setSelectionState] = useState<"none" | "start">("none");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [unavailableDateRanges, setUnavailableDateRanges] = useState<DateRange[]>([]);
  // availability window
  const [baseFrom, setBaseFrom] = useState<Date | null>(null);
  const [baseTo, setBaseTo] = useState<Date | null>(null);
  const isMobile = useIsMobile();
  // availability window = orignial available dates set by skipper - unavailable dates are selected
  const availableDates = useMemo(() => {
    if (!baseFrom || !baseTo) return [];
    const baseDays = daysBetween(baseFrom, baseTo);
    const unavailSet = new Set(unavailableDates.map(d => toYMD(startOfDay(d))));
    return baseDays.filter(d => !unavailSet.has(toYMD(d)));
  }, [baseFrom, baseTo, unavailableDates]);




  useEffect(() => {
    if (!user?.id) return;

    (async () => {
      const info = await getSkipperInfoById(user.id);

      const toStartOfDay = (v: string | Date) => {
        const d = v instanceof Date ? v : new Date(v);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
      };

      // Unavailable (Dates)
      const rawUnavail = Array.isArray(info?.unavailable_dates) ? info!.unavailable_dates : [];
      setUnavailableDates(rawUnavail.map(toStartOfDay));

      const rawAvail = Array.isArray(info?.available_dates) ? info!.available_dates : [];
      if (rawAvail.length > 0) {
        const availDates = rawAvail.map(toStartOfDay).sort((a, b) => a.getTime() - b.getTime());
        setBaseFrom(availDates[0]);
        setBaseTo(availDates[availDates.length - 1]);
      } else {
        setBaseFrom(null);
        setBaseTo(null);
      }
    })();
  }, [user?.id]);



  useEffect(() => {
    generateDateRangesFromDates(unavailableDates);
  }, [unavailableDates]);


  const generateDateRangesFromDates = (dates: Date[]) => {
    // Sets each date to midnight, removes duplicates and then sorts them
    const normalized = Array.from(
      new Map(
        dates.map(d => {
          const nd = startOfDay(d);
          return [nd.toDateString(), nd];
        })
      ).values()
    ).sort((a, b) => a.getTime() - b.getTime());

    if (normalized.length === 0) {
      setUnavailableDateRanges([]);
      return;
    }

    const sortedDates = normalized;

    const ranges: DateRange[] = [];
    let rangeStart = sortedDates[0];
    let previousDate = sortedDates[0];

    for (let i = 1; i < sortedDates.length; i++) {
      const currentDate = sortedDates[i];
      const previousDatePlusOne = new Date(previousDate);
      previousDatePlusOne.setDate(previousDate.getDate() + 1);

      if (currentDate.getTime() !== previousDatePlusOne.getTime()) {
        ranges.push({ from: rangeStart, to: previousDate });
        rangeStart = currentDate;
      }

      previousDate = currentDate;
    }

    ranges.push({ from: rangeStart, to: previousDate });

    setUnavailableDateRanges(ranges);
  };


  const handleDayClick = (date: Date | undefined) => {
    if (!date) return;
    const d = startOfDay(new Date(date));

    switch (selectionState) {
      case "none": {
        // start date
        setInitialDate(d);
        setRangeStart(d);
        setRangeEnd(null);
        setSelectionState("start");
        break;
      }
      case "start": {
        // final date
        if (!initialDate) {
          setInitialDate(d);
          setRangeStart(d);
          setRangeEnd(null);
          setSelectionState("start");
          return;
        }

        const anchor = startOfDay(new Date(initialDate));
        const from = isBefore(d, anchor) ? d : anchor;
        const to = isBefore(d, anchor) ? anchor : d;

        // handles both single days and date ranges (start date to end date)
        const days: Date[] = [];
        const cur = new Date(from);
        while (cur <= to) {
          days.push(startOfDay(new Date(cur)));
          cur.setDate(cur.getDate() + 1);
        }
        setUnavailableDates(prev => {
          const seen = new Set(prev.map(x => startOfDay(x).toDateString()));
          const out = [...prev];
          for (const day of days) {
            const key = day.toDateString();
            if (!seen.has(key)) {
              out.push(day);
              seen.add(key);
            }
          }
          return out;
        });

        // reset dates to add another range 
        setInitialDate(null);
        setRangeStart(null);
        setRangeEnd(null);
        setSelectionState("none");
        toast.success("Range added (not saved yet). Click Save to persist.");

        break;
      }
    }
  };

  const cancelDates = () => {
    setInitialDate(null);
    setRangeStart(null);
    setRangeEnd(null);
    setSelectionState("none");
  };

  const handleSaveUnavailability = async () => {
    if (!user?.id) {
      toast.error("User not authenticated");
      return;
    }

    setIsSubmitting(true);
    try {
      const normalizedUnavailable = Array.from(
        new Set(unavailableDates.map(d => toYMD(startOfDay(d))))
      );

      if (!baseFrom || !baseTo) {
        throw new Error("Base availability not set");
      }

      const baseDays = daysBetween(baseFrom, baseTo);
      const unavailSet = new Set(normalizedUnavailable);
      const derivedAvailableStrs = baseDays
        .filter(d => !unavailSet.has(toYMD(d)))
        .map(d => toYMD(d));


      await updateProfile({
        unavailable_dates: normalizedUnavailable,
        available_dates: derivedAvailableStrs,
      } as any);

      const asDates = normalizedUnavailable.map(s => startOfDay(new Date(s)));
      setUnavailableDates(asDates);
      generateDateRangesFromDates(asDates);
      toast.success("Availability updated successfully!");
    } catch (error) {
      console.error("Error saving availability:", error);
      toast.error("Failed to update availability");
    } finally {
      setIsSubmitting(false);
    }
  };


  const removeRange = (rangeIndex: number) => {
    const rangeToRemove = unavailableDateRanges[rangeIndex];
    if (!rangeToRemove.from || !rangeToRemove.to) return;

    const filteredDates = unavailableDates.filter((date) => {
      return !(date >= rangeToRemove.from! && date <= rangeToRemove.to!);
    });

    setUnavailableDates(filteredDates);

    const updatedRanges = [...unavailableDateRanges];
    updatedRanges.splice(rangeIndex, 1);
    setUnavailableDateRanges(updatedRanges);
  };

  const clearAllDates = () => {
    if (!user?.id) {
      toast.error("User not authenticated");
      return;
    }

    // reset selection
    setInitialDate(null);
    setRangeStart(null);
    setRangeEnd(null);
    setSelectionState("none");

    // clear local unavailable state only
    setUnavailableDates([]);
    setUnavailableDateRanges([]);

    toast.success("All unavailable dates cleared (not saved yet). Click Save to persist.");
  };

  return (
    <div className="space-y-6">
      <CalendarGuide />
      <CalendarLegend />

      <div className="flex flex-col w-full gap-8">
        <div className="w-full">
          <CalendarDisplay
            onDayClick={handleDayClick}
            unavailableDates={unavailableDates}
            availableDates={availableDates}
            rangeStart={rangeStart ?? undefined}
            rangeEnd={rangeEnd ?? undefined}
            showPreview={!!rangeStart && !!rangeEnd}
          />
        </div>

        <div
          className={`${isMobile ? "grid grid-cols-1" : "grid grid-cols-2"
            } gap-6`}
        >
          <UnavailableDateRangesList
            unavailableDateRanges={unavailableDateRanges}
            onRemoveRange={removeRange}
          />

          <div>
            <CalendarActionButtons
              isSubmitting={isSubmitting}
              onSave={handleSaveUnavailability}
              onClear={clearAllDates}
              hasUnavailableDates={unavailableDates.length > 0}
              onClearCurrent={cancelDates}
              hasCurrentSelection={selectionState !== "none" && !!rangeStart}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
