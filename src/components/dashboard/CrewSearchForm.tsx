import { useAuth } from "@/contexts/AuthContext";
import { getSearchableSkippers, getSkipperBookingConflicts, getSkipperByBuraId } from "@/integrations/supabase/util/charter";
import { eachDayOfInterval, format } from "date-fns";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import SearchForm from "./crew-search/SearchForm";
import SearchResults from "./crew-search/SearchResults";
import { CrewMember, mockCrewResults } from "./crew-search/mockData";

const results_storage_key = "crew-search-results";
const CACHE_VERSION_KEY = "crew-search-cache-version";
// Auto-derived from mock data — invalidates automatically when mockData.ts changes
const CURRENT_CACHE_VERSION = `${mockCrewResults.length}:${mockCrewResults.map((m) => m.BURA_ID).join(",")}`.slice(0, 64);

function loadResults(): CrewMember[] | null {
  try {
    if (sessionStorage.getItem(CACHE_VERSION_KEY) !== CURRENT_CACHE_VERSION) {
      sessionStorage.removeItem(results_storage_key);
      sessionStorage.setItem(CACHE_VERSION_KEY, CURRENT_CACHE_VERSION);
      return null;
    }

    const raw = sessionStorage.getItem(results_storage_key);
    if (raw) return JSON.parse(raw);
  } catch {
    //
  }

  return null;
}

function saveResults(results: CrewMember[] | null) {
  try {
    if (results) {
      sessionStorage.setItem(results_storage_key, JSON.stringify(results));
    } else {
      sessionStorage.removeItem(results_storage_key);
    }
  } catch {
    //
  }
}

const CrewSearchForm = ({
  onSearched,
  prefillFilters,
  excludeSkipperIds,
}: {
  onSearched?: () => void;
  prefillFilters?: Record<string, any>;
  excludeSkipperIds?: string[];
}) => {
  const [allSkippers, setAllSkippers] = useState<CrewMember[]>([]);
  const [searchResults, setSearchResults] = useState<CrewMember[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const { user } = useAuth();
  const autoTriggered = useRef(false);

  const isCharterDemo = user?.email === import.meta.env.VITE_CHARTER_DEMO_EMAIL || user?.email === import.meta.env.VITE_CHARTER_DEMO_EMAIL_2;

  useEffect(() => {
    saveResults(null);
    if (isCharterDemo) {
      setAllSkippers(mockCrewResults);
      return;
    }

    let cancelled = false;
    const loadSkippers = async () => {
      const skippers = await getSearchableSkippers();
      if (!cancelled) setAllSkippers(skippers as CrewMember[]);
    };
    loadSkippers();
    return () => { cancelled = true; };
  }, [isCharterDemo]);

  useEffect(() => {
    if (!isCharterDemo) saveResults(searchResults);
  }, [searchResults, isCharterDemo]);

  // When the charter arrives here via "Find other skippers", automatically run the
  // same search they used before, so they don't have to fill everything in again.
  // The flag makes sure this only fires once, not every time the skippers list updates.
  useEffect(() => {
    if (!prefillFilters || allSkippers.length === 0 || autoTriggered.current) return;
    autoTriggered.current = true;
    const searchData = {
      ...prefillFilters,
      dateRange: {
        from: prefillFilters.dateRangeFrom ? new Date(prefillFilters.dateRangeFrom) : undefined,
        to: prefillFilters.dateRangeTo ? new Date(prefillFilters.dateRangeTo) : undefined,
      },
    };
    handleSearch(searchData);
  }, [allSkippers, prefillFilters]);

  const handleSearch = async (searchData: any) => {
    setIsSearching(true);
    onSearched?.();
    setSearchKey((k) => k + 1);

    // BURA_ID direct lookup, bypass all filters except date range
    if (searchData.buraId) {
      let skipper: CrewMember | null = null;

      if (isCharterDemo) {
        const match = allSkippers.find(
          (s) => s.BURA_ID?.toLowerCase() === searchData.buraId.toLowerCase()
        );
        skipper = match ? { ...match } : null;
      } else {
        const result = await getSkipperByBuraId(searchData.buraId);
        skipper = result ? { ...result } as CrewMember : null;
      }

      if (!skipper) {
        setIsSearching(false);
        toast.error(`No skipper found with BURA ID: ${searchData.buraId}`);
        setSearchResults([]);
        return;
      }

      // Check availability for the selected date range
      if (searchData.dateRange?.from && searchData.dateRange?.to) {
        const days = eachDayOfInterval({
          start: searchData.dateRange.from,
          end: searchData.dateRange.to,
        }).map((d) => format(d, "yyyy-MM-dd"));

        const startStr = format(searchData.dateRange.from, "yyyy-MM-dd");
        const endStr = format(searchData.dateRange.to, "yyyy-MM-dd");

        // Check booking conflicts
        console.log("[BURA_ID search] skipper.id:", skipper.id, "startStr:", startStr, "endStr:", endStr);
        const hasBookingConflict = await getSkipperBookingConflicts(
          String(skipper.id),
          startStr,
          endStr
        );
        console.log("[BURA_ID search] hasBookingConflict:", hasBookingConflict);

        if (hasBookingConflict) {
          skipper.unavailabilityWarning = "Booked for another trip on these dates";
        }

        // Check unavailable_dates
        console.log("[BURA_ID search] unavailable_dates:", skipper.unavailable_dates);
        if (!skipper.unavailabilityWarning) {
          const unavailSet = new Set(skipper.unavailable_dates ?? []);
          const hasUnavailable = days.some((d) => unavailSet.has(d));
          console.log("[BURA_ID search] days:", days, "hasUnavailable:", hasUnavailable);
          if (hasUnavailable) {
            skipper.unavailabilityWarning = "Marked as unavailable for selected dates";
          }
        }
      }

      setIsSearching(false);
      if (skipper.unavailabilityWarning) {
        toast.warning(`Found skipper but they may be unavailable`);
      } else {
        toast.success(`Found skipper: ${skipper.name}`);
      }
      setSearchResults([skipper]);
      return;
    }

    let filteredResults = [...allSkippers];

    const vesselTypes: string[] = Array.isArray(searchData.vesselType)
      ? searchData.vesselType
      : searchData.vesselType ? [searchData.vesselType] : [];
    if (vesselTypes.length > 0) {
      const sels = vesselTypes.map((t) => t.toLowerCase());
      filteredResults = filteredResults.filter((crew) => {
        if (!crew.vessel_experience || crew.vessel_experience.length === 0) return false;
        return crew.vessel_experience.some((v) => {
          const exp = v.toLowerCase();
          return sels.some((sel) => {
            if (exp === sel) return true;
            if (sel.startsWith("sail") && exp.includes("sail")) return true;
            if (sel.startsWith("catamaran") && exp.includes("catamaran")) return true;
            if (sel.startsWith("motor") && (exp.includes("motor") || exp.includes("superyacht"))) return true;
            if (exp.includes("sail") && sel.includes("sail")) return true;
            if (exp.includes("catamaran") && sel.includes("catamaran")) return true;
            if ((exp.includes("motor") || exp.includes("superyacht")) && sel.includes("motor")) return true;
            return false;
          });
        });
      });
    }

    if (searchData.dateRange?.from && searchData.dateRange?.to) {
      const days = eachDayOfInterval({ start: searchData.dateRange.from, end: searchData.dateRange.to }).map(d => format(d, 'yyyy-MM-dd'));
      filteredResults = filteredResults.filter((crew) => {
        if (!crew.available_dates || crew.available_dates.length === 0) return true;
        const availableSet = new Set(crew.available_dates);
        return days.every(d => availableSet.has(d));
      });
    }

    if (searchData.selectedRoles && searchData.selectedRoles.length > 0) {
      filteredResults = filteredResults.filter((crew) => {
        if (!crew.roles || crew.roles.length === 0) return false;
        return searchData.selectedRoles.some((r: string) => crew.roles!.some((cr) => cr.toLowerCase() === r.toLowerCase()));
      });
    }

    const skipperRoleSelected = !searchData.selectedRoles?.length || searchData.selectedRoles.includes("skipper");
    if (skipperRoleSelected && searchData.selectedLicenses && searchData.selectedLicenses.length > 0) {
      filteredResults = filteredResults.filter((crew) => {
        // Only apply license filter to crew who have the skipper role.
        // Hostesses (and other non-skipper roles) should be exempt.
        const isSkipper = crew.roles?.some((r) => r.toLowerCase() === "skipper");
        if (!isSkipper) return true;
        return searchData.selectedLicenses.some(
          (license: string) =>
            crew.skipper_license === license ||
            crew.other_licenses?.includes(license)
        );
      });
    }

    // Filter based on date range availability
    if (searchData.dateRange?.from) {
      const searchFrom = new Date(searchData.dateRange.from);
      const searchTo = searchData.dateRange.to ? new Date(searchData.dateRange.to) : searchFrom;

      filteredResults = filteredResults.filter((crew) => {
        if (!crew.availability) return false;
        if (crew.availability === "Year-round") return true;

        const parts = crew.availability.split(" - ");
        if (parts.length !== 2) return false;

        // Seasonal ranges are recurring
        const seasonAnchor = new Date(`${parts[0].trim()}, 2000`);
        const seasonEndAnchor = new Date(`${parts[1].trim()}, 2000`);
        if (isNaN(seasonAnchor.getTime()) || isNaN(seasonEndAnchor.getTime())) return false;

        const year = searchFrom.getFullYear();
        const availFrom = new Date(year, seasonAnchor.getMonth(), seasonAnchor.getDate());
        const availTo = new Date(year, seasonEndAnchor.getMonth(), seasonEndAnchor.getDate());

        return availFrom <= searchFrom && availTo >= searchTo;
      });
    }

    if (searchData.experienceLevel && searchData.experienceLevel !== "any") {
      const levelMinYears: Record<string, number> = {
        beginner: 0,
        intermediate: 2,
        experienced: 5,
        expert: 8,
      };

      const min = levelMinYears[searchData.experienceLevel];

      if (min !== undefined) {
        filteredResults = filteredResults.filter((crew) => {
          const years = parseInt(crew.years_experience || "0", 10);
          return years >= min;
        });
      }
    }

    if (searchData.petFriendly && searchData.petFriendly !== "any") {
      filteredResults = filteredResults.filter((crew) => {
        if (!crew.preferences) return false;
        return crew.preferences.allows_pets === (searchData.petFriendly === "yes");
      });
    }

    if (searchData.isSmoker && searchData.isSmoker !== "any") {
      filteredResults = filteredResults.filter((crew) => {
        if (!crew.preferences) return false;
        return crew.preferences.is_smoker === (searchData.isSmoker === "yes");
      });
    }

    if (searchData.allowsKids && searchData.allowsKids !== "any") {
      filteredResults = filteredResults.filter((crew) => {
        if (!crew.preferences) return false;
        return crew.preferences.allows_kids === (searchData.allowsKids === "yes");
      });
    }

    if (searchData.hasVisibleTattoos && searchData.hasVisibleTattoos !== "any") {
      filteredResults = filteredResults.filter((crew) => {
        if (!crew.preferences) return false;
        return (
          crew.preferences.has_visible_tattoos ===
          (searchData.hasVisibleTattoos === "yes")
        );
      });
    }

    if (searchData.lgbtqFriendly && searchData.lgbtqFriendly !== "any") {
      filteredResults = filteredResults.filter((crew) => {
        if (!crew.preferences) return false;
        return crew.preferences.lgbtq_friendly === (searchData.lgbtqFriendly === "yes");
      });
    }

    if (searchData.proOnly && searchData.proOnly !== "any") {
      filteredResults = filteredResults.filter((crew) =>
        searchData.proOnly === "yes" ? crew.isPro : !crew.isPro
      );
    }

    // Hide skippers who are already booked or have declined for this trip
    if (excludeSkipperIds && excludeSkipperIds.length > 0) {
      const excluded = new Set(excludeSkipperIds.map(String));
      filteredResults = filteredResults.filter((crew) => !excluded.has(String(crew.id)));
    }

    // Pro users always appear first
    filteredResults.sort((a, b) => (b.isPro ? 1 : 0) - (a.isPro ? 1 : 0));

    setIsSearching(false);

    if (filteredResults.length === 0) {
      if (excludeSkipperIds && excludeSkipperIds.length > 0) {
        toast.info("No other available skippers match these filters. Try adjusting your search.");
      } else {
        toast.info("No crew members match your criteria. Try broadening your search.");
      }
    } else {
      toast.success(`Found ${filteredResults.length} crew members matching your criteria`);
    }

    setSearchResults(filteredResults);
  };

  return (
    <div className="space-y-8">
      <SearchForm onSearch={handleSearch} isSearching={isSearching} prefillFilters={prefillFilters} />

      {searchResults !== null && (
        <SearchResults
          key={searchKey}
          results={searchResults}
        />
      )}
    </div>
  );
};

export default CrewSearchForm;