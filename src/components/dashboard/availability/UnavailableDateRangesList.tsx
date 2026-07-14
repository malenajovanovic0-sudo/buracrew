
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";

interface UnavailableDateRangesListProps {
  unavailableDateRanges: DateRange[];
  onRemoveRange: (rangeIndex: number) => void;
}

const UnavailableDateRangesList = ({ 
  unavailableDateRanges, 
  onRemoveRange 
}: UnavailableDateRangesListProps) => {
  return (
    <div className="rounded-xl border p-4">
      <h3 className="font-medium mb-3">Your Unavailable Date Ranges</h3>
      {unavailableDateRanges.length === 0 ? (
        <p className="text-sm text-muted-foreground">No unavailable dates selected</p>
      ) : (
        <div>
          <p className="text-sm text-muted-foreground mb-2">
            {unavailableDateRanges.length} unavailable date ranges
          </p>
          <ul className="space-y-2 max-h-[200px] overflow-auto">
            {unavailableDateRanges.map((range, index) => (
              <li
                key={index}
                className="flex items-center justify-between bg-gray-50 p-2 rounded-lg"
              >
                <span className="text-sm">
                  {range.from && range.to
                    ? `${format(range.from, "MMM d, yyyy")} - ${format(range.to, "MMM d, yyyy")}`
                    : range.from
                    ? format(range.from, "MMM d, yyyy")
                    : "Invalid range"}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemoveRange(index)}
                  className="h-6 w-6 text-gray-500 hover:text-red-500 rounded-full"
                >
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default UnavailableDateRangesList;
