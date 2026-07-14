import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, MapPin, Ship, Euro, Info } from "lucide-react";
import { format, parse, isValid } from "date-fns";

interface BookingRequestItemProps {
  request: any;
  onAccept: (request: any) => void;
  onDecline: (request: any) => void;
  onViewInfo: (request: any) => void;
}

export const BookingRequestItem = ({
  request,
  onAccept,
  onDecline,
  onViewInfo,
}: BookingRequestItemProps) => {
  const handleAccept = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // console.log("Accept clicked for request:", request);
    onAccept(request);
  };

  const handleDecline = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDecline(request);
  };

  const handleViewInfo = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onViewInfo(request);
  };

  // Format the date string to dd/mm/yyyy
  const formatDateString = (dateStr: string) => {
    if (!dateStr) return "";

    // If it contains a range with " - ", process each part
    if (dateStr.includes(" - ")) {
      const [startDate, endDate] = dateStr.split(" - ");
      const formattedStart = formatDateString(startDate);
      const formattedEnd = formatDateString(endDate);
      return `${formattedStart} - ${formattedEnd}`;
    }

    // Try to parse the date - attempt different formats
    const possibleFormats = ["yyyy-MM-dd", "MM/dd/yyyy", "yyyy/MM/dd"];
    let parsedDate = null;

    for (const formatStr of possibleFormats) {
      const attemptParse = parse(dateStr, formatStr, new Date());
      if (isValid(attemptParse)) {
        parsedDate = attemptParse;
        break;
      }
    }

    // If we successfully parsed the date, format it as dd/mm/yyyy
    if (parsedDate && isValid(parsedDate)) {
      return format(parsedDate, "dd/MM/yyyy");
    }

    // If we couldn't parse it, return the original string
    return dateStr;
  };

  // Format compensation to display in Euros
  const formatAmount = (compensation: string) => {
    if (!compensation) return "Not specified";

    // Remove any existing currency symbols
    const amount = compensation.replace(/[€$]/g, "").trim();
    return `€${amount}`;
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={request.avatar} alt={request.name} />
            <AvatarFallback>{request.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="text-lg font-medium">{request.name}</h3>
            <p className="text-sm text-muted-foreground">{request.role}</p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{formatDateString(request.date)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{request.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Ship className="h-4 w-4 text-muted-foreground" />
                <span>{request.vesselType}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Euro className="h-4 w-4 text-muted-foreground" />
                <span>{formatAmount(request.compensation)}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t bg-muted/50 px-6 py-3">
        <div className="flex justify-between w-full">
          <Button variant="outline" size="sm" onClick={handleViewInfo}>
            <Info className="mr-2 h-4 w-4" />
            View Info
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleDecline}>
              Decline
            </Button>
            <Button size="sm" onClick={handleAccept}>
              Accept
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};
