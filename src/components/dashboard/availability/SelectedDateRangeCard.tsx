import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

interface SelectedDateRangeCardProps {
  dateRange: DateRange | undefined;
  onAddDateRange: () => void;
}

const SelectedDateRangeCard = ({
  dateRange,
  onAddDateRange,
}: SelectedDateRangeCardProps) => {
  // console.log("SelectedDateRangeCard rendering with dateRange:", dateRange);

  return (
    <Card className="p-4 border rounded-xl">
      <div className="mb-4">
        <h3 className="font-medium">Selected Date Range</h3>
      </div>

      <div className="p-3 bg-gray-50 rounded-lg mb-3">
        {dateRange && dateRange.from ? (
          <div className="space-y-2">
            <p className="flex items-center gap-2">
              <span className="text-sm font-medium">From:</span>
              <span className="text-sm">{format(dateRange.from, "PPP")}</span>
            </p>
            {dateRange.to ? (
              <p className="flex items-center gap-2">
                <span className="text-sm font-medium">To:</span>
                <span className="text-sm">{format(dateRange.to, "PPP")}</span>
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No date range selected
          </p>
        )}
      </div>

      {dateRange && dateRange.from && (
        <Button
          onClick={onAddDateRange}
          className="w-full flex items-center justify-center gap-2 rounded-lg"
          variant="outline"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add to Unavailable Dates</span>
        </Button>
      )}
    </Card>
  );
};

export default SelectedDateRangeCard;
