
import { useState, useEffect } from "react";
import { toast } from "sonner";
import BasicSearchFields from "./BasicSearchFields";
import AdvancedSearchOptions from "./AdvancedSearchOptions";
import SearchButton from "./SearchButton";

interface SearchFormProps {
  onSearch: (searchData: any) => void;
  isSearching: boolean;
  prefillFilters?: Record<string, any>;
}

const storage_key = "crew-search-filters";

function loadFilters() {
  try {
    const raw = sessionStorage.getItem(storage_key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return null;
}

function saveFilters(data: Record<string, any>) {
  try {
    sessionStorage.setItem(storage_key, JSON.stringify(data));
  } catch {
    // ignore
  }
}

const SearchForm = ({ onSearch, isSearching, prefillFilters }: SearchFormProps) => {
  const initial = prefillFilters ?? loadFilters();

  // BURA ID direct lookup
  const [buraId, setBuraId] = useState<string>(initial?.buraId ?? "");

  // Basic search states
  const [vesselType, setVesselType] = useState<string[]>(
    Array.isArray(initial?.vesselType) ? initial.vesselType : (initial?.vesselType ? [initial.vesselType] : [])
  );
  const [destination, setDestination] = useState<string>(initial?.destination ?? "");
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: initial?.dateRangeFrom ? new Date(initial.dateRangeFrom) : undefined,
    to: initial?.dateRangeTo ? new Date(initial.dateRangeTo) : undefined,
  });

  // Advanced search states
  const [showAdvanced, setShowAdvanced] = useState<boolean>(initial?.showAdvanced ?? false);
  const [selectedLicenses, setSelectedLicenses] = useState<string[]>(initial?.selectedLicenses ?? []);
  const [experienceLevel, setExperienceLevel] = useState<string>(initial?.experienceLevel ?? "any");
  const [petFriendly, setPetFriendly] = useState<string>(initial?.petFriendly ?? "any");
  const [isSmoker, setIsSmoker] = useState<string>(initial?.isSmoker ?? "any");
  const [allowsKids, setAllowsKids] = useState<string>(initial?.allowsKids ?? "any");
  const [hasVisibleTattoos, setHasVisibleTattoos] = useState<string>(initial?.hasVisibleTattoos ?? "any");
  const [lgbtqFriendly, setLgbtqFriendly] = useState<string>(initial?.lgbtqFriendly ?? "any");
  const [languages, setLanguages] = useState<string[]>(initial?.languages ?? []);
  const [selectedRoles, setSelectedRoles] = useState<string[]>(initial?.selectedRoles ?? []);
  const [proOnly, setProOnly] = useState<string>(initial?.proOnly ?? "any");

  // When prefillFilters arrives async (e.g. from email URL param), update all fields
  useEffect(() => {
    if (!prefillFilters) return;
    setVesselType(Array.isArray(prefillFilters.vesselType) ? prefillFilters.vesselType : (prefillFilters.vesselType ? [prefillFilters.vesselType] : []));
    setDestination(prefillFilters.destination ?? "");
    setDateRange({
      from: prefillFilters.dateRangeFrom ? new Date(prefillFilters.dateRangeFrom) : undefined,
      to: prefillFilters.dateRangeTo ? new Date(prefillFilters.dateRangeTo) : undefined,
    });
    setShowAdvanced(prefillFilters.showAdvanced ?? false);
    setSelectedLicenses(prefillFilters.selectedLicenses ?? []);
    setSelectedRoles(prefillFilters.selectedRoles ?? []);
    setExperienceLevel(prefillFilters.experienceLevel ?? "any");
    setPetFriendly(prefillFilters.petFriendly ?? "any");
    setIsSmoker(prefillFilters.isSmoker ?? "any");
    setAllowsKids(prefillFilters.allowsKids ?? "any");
    setHasVisibleTattoos(prefillFilters.hasVisibleTattoos ?? "any");
    setLgbtqFriendly(prefillFilters.lgbtqFriendly ?? "any");
    setLanguages(prefillFilters.languages ?? []);
    setProOnly(prefillFilters.proOnly ?? "any");
  }, [prefillFilters]);

  useEffect(() => {
    saveFilters({
      buraId,
      vesselType,
      destination,
      dateRangeFrom: dateRange.from?.toISOString() ?? null,
      dateRangeTo: dateRange.to?.toISOString() ?? null,
      showAdvanced,
      selectedLicenses,
      selectedRoles,
      experienceLevel,
      petFriendly,
      isSmoker,
      allowsKids,
      hasVisibleTattoos,
      lgbtqFriendly,
      languages,
      proOnly,
    });
  }, [
    buraId, vesselType, destination, dateRange, showAdvanced, selectedLicenses,
    selectedRoles, experienceLevel, petFriendly, isSmoker, allowsKids,
    hasVisibleTattoos, lgbtqFriendly, languages, proOnly,
  ]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    const hasBuraId = !!(buraId && buraId.trim());
    const missing = [];
    if (!hasBuraId) {
      if (!destination) missing.push("Location");
      if (vesselType.length === 0) missing.push("Vessel Type");
      const skipperRoleSelected = selectedRoles.length === 0 || selectedRoles.includes("skipper");
      if (skipperRoleSelected && selectedLicenses.length === 0) missing.push("License");
    }
    if (!dateRange.from || !dateRange.to) missing.push("Date Range");

    if (missing.length > 0) {
      toast.error(`Please fill in: ${missing.join(", ")}`);
      return;
    }

    const searchData = {
      buraId: hasBuraId ? buraId.trim() : "",
      vesselType,
      destination,
      dateRange,
      selectedLicenses,
      selectedRoles,
      experienceLevel,
      petFriendly,
      isSmoker,
      allowsKids,
      hasVisibleTattoos,
      lgbtqFriendly,
      languages,
      proOnly,
    };

    onSearch(searchData);
  };

  return (
    <form onSubmit={handleSearch} className="space-y-6">
      <BasicSearchFields
        buraId={buraId}
        setBuraId={setBuraId}
        vesselType={vesselType}
        setVesselType={setVesselType}
        destination={destination}
        setDestination={setDestination}
        dateRange={dateRange}
        setDateRange={setDateRange}
        selectedLicenses={selectedLicenses}
        setSelectedLicenses={setSelectedLicenses}
        selectedRoles={selectedRoles}
        setSelectedRoles={setSelectedRoles}
      />

      <AdvancedSearchOptions
        showAdvanced={showAdvanced}
        setShowAdvanced={setShowAdvanced}
        experienceLevel={experienceLevel}
        setExperienceLevel={setExperienceLevel}
        petFriendly={petFriendly}
        setPetFriendly={setPetFriendly}
        isSmoker={isSmoker}
        setIsSmoker={setIsSmoker}
        allowsKids={allowsKids}
        setAllowsKids={setAllowsKids}
        hasVisibleTattoos={hasVisibleTattoos}
        setHasVisibleTattoos={setHasVisibleTattoos}
        lgbtqFriendly={lgbtqFriendly}
        setLgbtqFriendly={setLgbtqFriendly}
        languages={languages}
        setLanguages={setLanguages}
        proOnly={proOnly}
        setProOnly={setProOnly}
      />

      <SearchButton isSearching={isSearching} />
    </form>
  );
};

export default SearchForm;
