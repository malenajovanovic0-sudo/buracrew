
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

const QuickActionsCard = () => {
  const navigate = useNavigate();

  const handleFindCrewClick = () => {
    navigate("/dashboard/charter?tab=browse-skippers");
  };

  const handleContactSupportClick = () => {
    window.location.href = "mailto:office@buracrew.com";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-4">
        <Button className="bg-ocean-600 hover:bg-ocean-700 rounded-xl transition-transform hover:scale-105 hover:text-inherit" onClick={handleFindCrewClick}>
          <Search className="mr-2 h-4 w-4" />
          Find Crew
        </Button>
        <Button variant="outline" className="rounded-xl border-gray-300 hover:border-gray-400 transition-transform hover:scale-105 hover:text-inherit" onClick={handleContactSupportClick}>
          <MessageSquare className="mr-2 h-4 w-4" />
          Contact Support
        </Button>
      </CardContent>
    </Card>
  );
};

export default QuickActionsCard;
