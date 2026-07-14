import { useState } from "react";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import CrewCard from "@/components/common/CrewCard";
  import { CalendarX, Star, ChevronDown } from "lucide-react";

  import { CrewMember } from "./mockData";

  const INITIAL_COUNT = 3;

  interface SearchResultsProps {
    results: CrewMember[];
  }

  const SearchResults = ({ results }: SearchResultsProps) => {
    const [showAll, setShowAll] = useState(false);

    if (!results || results.length === 0) {
      return null;
    }

    // Check if we're using AI matching (if any crew has a matchScore)
    const hasMatchScores = results.some(crew => crew.matchScore !== undefined);
    const visibleResults = showAll ? results : results.slice(0, INITIAL_COUNT);
    const hasMore = results.length > INITIAL_COUNT;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">Search Results</h3>
          <Badge variant="outline" className="font-normal">
            {results.length} found
          </Badge>
        </div>

        {hasMatchScores && (
          <div className="bg-ocean-50 p-3 rounded-md mb-4 flex items-center text-sm text-ocean-800">
            <Star className="h-4 w-4 text-yellow-500 mr-2" />
            <p>Results are sorted by AI match score based on your preferences</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleResults.map((crew) => (
            <div key={crew.id} className="relative">
              {crew.isPro && (
                <div className="absolute -top-2 -left-2 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{ background: "#FFF3CC", border: "1px solid #E8C84A", color: "#A07A10" }}>
                  <Star className="h-3 w-3" style={{ fill: "#C9A84C", color: "#C9A84C" }} />
                  Pro
                </div>
              )}
              {crew.unavailabilityWarning && (
                <div className="absolute -top-2 -right-2 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{ background: "#FFF0E0", border: "1px solid #E8A84A", color: "#A05A10" }}>
                  <CalendarX className="h-3 w-3" style={{ color: "#C98A4C" }} />
                  Unavailable
                </div>
              )}
              {!crew.unavailabilityWarning && crew.matchScore && crew.matchScore > 1 && (
                <div className="absolute -top-2 -right-2 z-10 bg-yellow-400 text-navy-900 font-medium text-xs px-2 py-1 rounded-full flex items-center">
                  <Star className="h-3 w-3 mr-1 text-yellow-600" />
                  Top Match
                </div>
              )}
              <CrewCard crew={crew} showFullProfile={false} />
            </div>
          ))}
        </div>

        {hasMore && !showAll && (
          <div className="flex justify-center pt-2">
            <Button
              variant="outline"
              onClick={() => setShowAll(true)}
              className="flex items-center gap-2"
            >
              See More ({results.length - INITIAL_COUNT} more)
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    );
  };

  export default SearchResults;