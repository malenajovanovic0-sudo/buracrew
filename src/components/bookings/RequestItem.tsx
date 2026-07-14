
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, MapPin, Ship } from "lucide-react";
import { formatDateDisplay, formatAmount } from "@/utils/dateFormatters";
import { DeclineConfirmationDialog } from "./DeclineConfirmationDialog";

interface RequestItemProps {
  request: any;
  onAccept: (request: any) => void;
  onDecline: (request: any) => void;
  onViewInfo: (request: any) => void;
}

export const RequestItem = ({ request, onAccept, onDecline, onViewInfo }: RequestItemProps) => {
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  
  const handleDeclineClick = () => {
    setShowDeclineDialog(true);
  };
  
  const handleConfirmDecline = () => {
    onDecline(request);
    setShowDeclineDialog(false);
  };
  
  const handleCancelDecline = () => {
    setShowDeclineDialog(false);
  };

  return (
    <>
      <div className="rounded-lg border p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium">{request.name}</h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="mr-1 h-3 w-3" />
              <span>{request.location}</span>
            </div>
          </div>
          <Badge className="bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 border-yellow-500/20">Pending</Badge>
        </div>
        
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Vessel Type</p>
            <div className="flex items-center">
              <Ship className="mr-1 h-3 w-3" />
              <span>{request.vesselType || "Not specified"}</span>
            </div>
          </div>
          <div>
            <p className="text-muted-foreground">Amount</p>
            <div className="flex items-center">
              <span>€{formatAmount(request.compensation)}</span>
            </div>
          </div>
          <div className="col-span-2">
            <p className="text-muted-foreground">Dates</p>
            <div className="flex items-center">
              <CalendarDays className="mr-1 h-3 w-3" />
              <span>{formatDateDisplay(request.date)}</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex justify-between">
          <Button 
            variant="outline" 
            size="sm" 
            className="rounded-xl border-gray-300 hover:border-gray-400 transition-transform hover:scale-105 hover:text-inherit"
            onClick={() => onViewInfo(request)}
          >
            View Details
          </Button>
          <div className="space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-xl border-gray-300 hover:border-gray-400 transition-transform hover:scale-105 hover:text-inherit" 
              onClick={handleDeclineClick}
            >
              Decline
            </Button>
            <Button 
              size="sm" 
              className="rounded-xl transition-transform hover:scale-105" 
              onClick={() => onAccept(request)}
            >
              Accept
            </Button>
          </div>
        </div>
      </div>
      
      <DeclineConfirmationDialog
        open={showDeclineDialog}
        onOpenChange={setShowDeclineDialog}
        onConfirm={handleConfirmDecline}
        onCancel={handleCancelDecline}
      />
    </>
  );
};
