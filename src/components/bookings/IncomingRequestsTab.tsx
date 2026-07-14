
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RequestItem } from "./RequestItem";
import { DeclinedRequestsList } from "./DeclinedRequestsList";

interface IncomingRequestsTabProps {
  requests: any[];
  onAccept: (request: any) => void;
  onViewInfo: (request: any) => void;
}

export const IncomingRequestsTab = ({ requests, onAccept, onViewInfo }: IncomingRequestsTabProps) => {
  const [showAllRequests, setShowAllRequests] = useState(false);
  const [declinedRequests, setDeclinedRequests] = useState<any[]>([]);
  
  const activeRequests = requests.filter(
    request => !declinedRequests.some(declined => declined.id === request.id) && request.role === "charter"
  );

  const visibleRequests = showAllRequests 
    ? activeRequests 
    : activeRequests.slice(0, 5);
  
  const hasMoreRequests = activeRequests.length > 5;

  const handleDecline = (request: any) => {
    setDeclinedRequests(prev => [...prev, request]);
  };
  
  const handleRestoreDeclined = (id: string) => {
    setDeclinedRequests(
      declinedRequests.filter(item => item.id !== id)
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Requests Requiring Your Response</CardTitle>
      </CardHeader>
      <CardContent>
        {activeRequests.length > 0 ? (
          <div className="space-y-4">
            {visibleRequests.map(request => (
              <RequestItem
                key={request.id}
                request={request}
                onAccept={onAccept}
                onDecline={handleDecline}
                onViewInfo={onViewInfo}
              />
            ))}
            
            {hasMoreRequests && (
              <div className="text-center pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowAllRequests(!showAllRequests)}
                >
                  {showAllRequests ? "Show Less" : "View More"}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <p className="text-center text-muted-foreground">No incoming requests at this time.</p>
        )}
        
        <DeclinedRequestsList 
          declinedRequests={declinedRequests} 
          onRestoreRequest={handleRestoreDeclined} 
        />
      </CardContent>
    </Card>
  );
};
