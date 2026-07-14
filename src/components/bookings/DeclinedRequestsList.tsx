
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp } from "lucide-react";
import { DeclinedRequestItem } from "./DeclinedRequestItem";

interface DeclinedRequestsListProps {
  declinedRequests: any[];
  onRestoreRequest: (id: string) => void;
}

export const DeclinedRequestsList = ({ 
  declinedRequests, 
  onRestoreRequest 
}: DeclinedRequestsListProps) => {
  const [openDeclined, setOpenDeclined] = useState(false);
  
  if (declinedRequests.length === 0) {
    return null;
  }

  return (
    <div className="mt-6">
      <Collapsible
        open={openDeclined}
        onOpenChange={setOpenDeclined}
        className="w-full"
      >
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="flex w-full justify-between">
            <span>Declined Offers ({declinedRequests.length})</span>
            {openDeclined ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 space-y-4">
          {declinedRequests.map((request) => (
            <DeclinedRequestItem 
              key={request.id} 
              request={request} 
              onRestore={onRestoreRequest} 
            />
          ))}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};
