import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CrewMember, mockCrewResults } from './crew-search/mockData';
import CrewSearchForm from './CrewSearchForm';
import { getSearchFiltersForTrip, getBookedSkipperIdsForTrip } from '@/integrations/supabase/util/charter';

const SkipperBrowser = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Save the search filters and skippers to exclude the moment this page opens.
  // We store them here so they don't get lost when we clean up the URL below.
  const [prefillFilters, setPrefillFilters] = useState<Record<string, any> | undefined>(() => (location.state as any)?.prefillFilters);
  const [excludeSkipperIds, setExcludeSkipperIds] = useState<string[] | undefined>(() => (location.state as any)?.excludeSkipperIds);

  // If tripId is in URL params (from email), fetch filters and excluded skippers
  useEffect(() => {
    const tripId = searchParams.get('tripId');
    if (!tripId || prefillFilters) return;

    const fetchTripData = async () => {
      const [filters, excludeIds] = await Promise.all([
        getSearchFiltersForTrip(Number(tripId)),
        getBookedSkipperIdsForTrip(Number(tripId)),
      ]);
      if (filters) setPrefillFilters(filters);
      if (excludeIds?.length) setExcludeSkipperIds(excludeIds);
      sessionStorage.setItem("book-other-skippers-trip-id", tripId);
    };
    fetchTripData();
  }, [searchParams]);
  // Remove the filters from the URL history so that if the charter leaves this page
  // and comes back, the search doesn't auto-run again unexpectedly.
  useEffect(() => {
    if (prefillFilters || excludeSkipperIds) {
      navigate(location.pathname + location.search, { replace: true, state: {} });
    }
  }, []);

  const enhancedSkippers = mockCrewResults
    .filter((skipper) => skipper.role.toLowerCase().includes('skipper'))
    .map((skipper) => ({
      ...skipper,
      crewId:
        skipper.crewId || `BSK-2023-${String(skipper.id).padStart(3, '0')}`,
    }))
    .slice(0, 12);

  const [featuredSkippers, setFeaturedSkippers] =
    useState<CrewMember[]>(enhancedSkippers);
  const [searchResults, setSearchResults] = useState<CrewMember[]>([]);
  const [hasSearched, setHasSearched] = useState(() => {
    try {
      return sessionStorage.getItem("crew-search-results") !== null;
    } catch {
      return false;
    }
  });

  return (
    <div className="space-y-8">
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #EEF3FA',
          borderRadius: 18,
          boxShadow: '0px 22px 60px rgba(11,31,53,0.08)',
          padding: 28,
        }}
      >
        <CrewSearchForm
          onSearched={() => setHasSearched(true)}
          prefillFilters={prefillFilters}
          excludeSkipperIds={excludeSkipperIds}
        />
      </div>
    </div>
  );
};

export default SkipperBrowser;
