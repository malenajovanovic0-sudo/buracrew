
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CrewSearchForm from "@/components/dashboard/CrewSearchForm";
import { Toaster } from "@/components/ui/toaster";

const SearchCrew = () => {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Find Qualified Crew</h2>
          <p className="text-muted-foreground">
            Search for available skippers and crew members for your upcoming trips
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Search Filters</CardTitle>
            <CardDescription>
              Narrow your search with specific criteria
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CrewSearchForm />
          </CardContent>
        </Card>
      </div>
      <Toaster />
    </DashboardLayout>
  );
};

export default SearchCrew;
