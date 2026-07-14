
import { Button } from "@/components/ui/button";
import { formatDateDisplay } from "@/utils/dateFormatters";

interface DeclinedRequestItemProps {
  request: any;
  onRestore: (id: string) => void;
}

export const DeclinedRequestItem = ({ request, onRestore }: DeclinedRequestItemProps) => {
  return (
    <div className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0 opacity-70">
      <div>
        <p className="font-medium">{request.name}</p>
        <p className="text-sm text-muted-foreground">{formatDateDisplay(request.date)}</p>
      </div>
      <Button 
        variant="outline"
        size="sm" 
        onClick={() => onRestore(request.id)}
      >
        Restore
      </Button>
    </div>
  );
};
