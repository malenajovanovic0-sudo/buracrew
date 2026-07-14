import { HelpCircle } from "lucide-react";

const CalendarGuide = () => {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-blue-800">
      <div className="flex items-start gap-3">
        <HelpCircle className="h-6 w-6 text-blue-500 mt-0.5 flex-shrink-0" />
        <div className="space-y-2">
          <h3 className="font-medium">How to mark your unavailability</h3>

          <p className="text-sm">
            You’re setting the days you are <strong>unavailable to work</strong> within
            your availability window. Days inside that window that are{" "}
            <strong>not</strong> marked as unavailable will be treated as{" "}
            <strong>open for hire</strong>.
          </p>

          <ol className="list-decimal pl-5 text-sm space-y-1">
            <li>
              <strong>Pick the first day:</strong> click the first day of the period you
              are unavailable.
            </li>
            <li>
              <strong>Pick the last day:</strong> click the final day of that period. The
              whole range between the two dates will be marked as unavailable.
            </li>
            <li>
              <strong>Single days:</strong> to block just one day, click the same date
              twice (start and end on the same day).
            </li>
          </ol>

          <p className="text-sm">
            You can repeat these steps to add as many unavailable periods as you need.
            When you’re done, click <strong>Save</strong> to store your changes.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CalendarGuide;
