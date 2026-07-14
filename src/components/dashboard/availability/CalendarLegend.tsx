
const CalendarLegend = () => {
  return (
    <div className="flex flex-wrap gap-4 items-center">
      <div className="flex items-center gap-2">
        <div className="h-4 w-4 rounded-full bg-gray-200"></div>
        <span className="text-sm">Available</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="h-4 w-4 rounded-full bg-red-100 border-2 border-red-500"></div>
        <span className="text-sm">Unavailable</span>
      </div>
    </div>
  );
};

export default CalendarLegend;
