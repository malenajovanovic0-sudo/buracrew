import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { DateRange } from "react-day-picker";
import { useIsMobile } from "@/hooks/use-mobile";

interface CalendarDisplayProps {
  onDayClick: (day: Date) => void | Promise<void>;
  tempRange?: DateRange;
  unavailableDates: Date[];
  availableDates?: Date[];
  rangeStart?: Date;
  rangeEnd?: Date;
  showPreview?: boolean;
}

const CalendarDisplay = ({
  onDayClick,
  tempRange,
  unavailableDates,
  availableDates,
  rangeStart,
  rangeEnd,
  showPreview,
}: CalendarDisplayProps) => {
  const isMobile = useIsMobile();
  // normalise MM-DD
  const asMD = (d: Date) =>
    `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const unavailableMD = new Set(unavailableDates.map((d) => asMD(new Date(d))));
  const availableMD = new Set((availableDates ?? []).map((d) => asMD(new Date(d))));

  const isUnavailableMD = (day: Date) => unavailableMD.has(asMD(day));
  const isAvailableMD = (day: Date) => !isUnavailableMD(day) && availableMD.has(asMD(day));

  const previewDays: Date[] = [];
  if (showPreview && rangeStart && rangeEnd) {
    const s = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), rangeStart.getDate());
    const e = new Date(rangeEnd.getFullYear(), rangeEnd.getMonth(), rangeEnd.getDate());
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      previewDays.push(new Date(d));
    }
  }

  return (
    <Card className="overflow-hidden w-full">
      <CardContent className="p-0">
        <div className="w-full">
          <Calendar
            mode="single"
            selected={undefined}
            onDayClick={onDayClick}
            modifiers={{
              unavailable: isUnavailableMD,
              available: isAvailableMD,
              rangeStart: rangeStart ? [rangeStart] : [],
              rangeEnd: rangeEnd ? [rangeEnd] : [],
              rangeMiddle: previewDays.slice(1, -1),
            }}
            modifiersStyles={{
              rangeStart: {
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                color: "#ef4444",
                fontWeight: "bold",
              },
              rangeMiddle: {
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                color: "#ef4444",
                fontWeight: "bold",
              },
              rangeEnd: {
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                color: "#ef4444",
                fontWeight: "bold",
              },
              unavailable: {
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                color: "#ef4444",
                fontWeight: "bold",
                textDecoration: "line-through",
              },
              available: {
                backgroundColor: "rgba(37, 99, 235, 0.12)",
                color: "#2563eb",
                fontWeight: "bold",
              },
            }}
            className="pointer-events-auto border-0 w-full p-4"
            numberOfMonths={isMobile ? 1 : 3}
            showOutsideDays
            classNames={{
              table: "w-full",
            }}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default CalendarDisplay;