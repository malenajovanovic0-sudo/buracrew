
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";

interface CalendarActionButtonsProps {
  isSubmitting: boolean;
  onSave: () => void;
  onClear: () => void;
  hasUnavailableDates: boolean;
  onClearCurrent: () => void;
  hasCurrentSelection: boolean;
}

const CalendarActionButtons = ({
  isSubmitting,
  onSave,
  onClear,
  hasUnavailableDates,
  onClearCurrent,
  hasCurrentSelection,
}: CalendarActionButtonsProps) => {
  return (
    <div className="flex flex-col gap-4">
      <Button
        onClick={onSave}
        disabled={isSubmitting}
        className="w-full bg-red-600 hover:bg-red-700"
      >
        {isSubmitting ? (
          <span className="flex items-center">
            <Check className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </span>
        ) : (
          <span className="flex items-center">
            <Check className="mr-2 h-4 w-4" />
            Save Unavailable Dates
          </span>
        )}
      </Button>
      {/*Clear current dates button*/}
      <Button
        variant="secondary"
        onClick={onClearCurrent}
        disabled={!hasCurrentSelection || isSubmitting}
        className="w-full"
      >
        <span className="flex items-center">
          <X className="mr-2 h-4 w-4" />
          Clear Current Dates
        </span>
      </Button>
      <Button
        variant="outline"
        onClick={onClear}
        disabled={!hasUnavailableDates || isSubmitting}
      >
        Clear All Unavailable Dates
      </Button>
    </div>
  );
};

export default CalendarActionButtons;
