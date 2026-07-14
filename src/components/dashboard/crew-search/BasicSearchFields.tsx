import { Button } from "@/components/ui/button";
import { useState } from "react";

import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { vesselExperience } from "@/data/profileSetupData";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Search, X } from "lucide-react";
import { getAvailableLicenses } from "./mockData";

export const croatianMarinas = [
  { value: "split", label: "Split (ACI Marina)" },
  { value: "dubrovnik", label: "Dubrovnik (ACI Marina)" },
  { value: "zadar", label: "Zadar (Marina Zadar)" },
  { value: "sibenik", label: "Šibenik (Marina Mandalina)" },
  { value: "pula", label: "Pula (ACI Marina)" },
  { value: "rijeka", label: "Rijeka Marina" },
  { value: "trogir", label: "Trogir (ACI Marina)" },
  { value: "biograd", label: "Biograd (Marina Kornati)" },
  { value: "primosten", label: "Primošten Marina" },
  { value: "hvar", label: "Hvar (ACI Marina)" },
  { value: "korcula", label: "Korčula (ACI Marina)" }
];


const crewRoles = [
  { id: "skipper", label: "Skipper" },
  { id: "hostess", label: "Hostess" },
];

interface BasicSearchFieldsProps {
  buraId?: string;
  setBuraId?: (value: string) => void;
  vesselType: string[];
  setVesselType: (value: string[]) => void;
  location?: string;
  setLocation?: (value: string) => void;
  destination?: string;
  setDestination?: (value: string) => void;
  dateRange?: {
    from: Date | undefined;
    to: Date | undefined;
  };
  setDateRange?: (range: {
    from: Date | undefined;
    to: Date | undefined;
  }) => void;
  experience?: number[];
  setExperience?: (value: number[]) => void;
  selectedLicenses?: string[];
  setSelectedLicenses?: (value: string[]) => void;
  selectedRoles?: string[];
  setSelectedRoles?: (value: string[]) => void;
}

const BasicSearchFields = ({
  buraId,
  setBuraId,
  location,
  setLocation,
  vesselType,
  setVesselType,
  dateRange,
  setDateRange,
  experience,
  setExperience,
  destination,
  setDestination,
  selectedLicenses: selectedLicensesProp,
  setSelectedLicenses: setSelectedLicensesProp,
  selectedRoles: selectedRolesProp,
  setSelectedRoles: setSelectedRolesProp,
}: BasicSearchFieldsProps) => {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [vesselOpen, setVesselOpen] = useState(false);
  const [vesselSearch, setVesselSearch] = useState("");
  const [licenseOpen, setLicenseOpen] = useState(false);
  const [licenseSearch, setLicenseSearch] = useState("");
  const [roleOpen, setRoleOpen] = useState(false);

  const selectedLicenses = selectedLicensesProp ?? [];
  const setSelectedLicenses = setSelectedLicensesProp ?? (() => { });
  const selectedRoles = selectedRolesProp ?? [];
  const setSelectedRoles = setSelectedRolesProp ?? (() => { });

  // Use destination if location is not provided
  const actualLocation = location || destination || "";
  const setActualLocation = setLocation || setDestination || (() => { });

  // Default values for optional props
  const actualDateRange = dateRange || { from: undefined, to: undefined };
  const setActualDateRange = setDateRange || (() => { });
  const actualExperience = experience || [0];
  const setActualExperience = setExperience || (() => { });

  const filteredMarinas = searchValue
    ? croatianMarinas.filter(marina =>
      marina.label.toLowerCase().includes(searchValue.toLowerCase()))
    : croatianMarinas;

  const allVesselTypes = vesselExperience;
  const filteredVesselTypes = vesselSearch
    ? allVesselTypes.filter((v) => v.toLowerCase().includes(vesselSearch.toLowerCase()))
    : allVesselTypes;

  // Available licenses from mock data cached
  const allLicenses = getAvailableLicenses();
  const filteredLicenses = licenseSearch
    ? allLicenses.filter((l) => l.toLowerCase().includes(licenseSearch.toLowerCase()))
    : allLicenses;

  const fieldLabelStyle: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 650,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: '#5D738A',
    marginBottom: 8,
    display: 'flex',
    alignItems: 'center',
  };

  const inputStyle: React.CSSProperties = {
    height: 44,
    borderRadius: 14,
    border: '1px solid rgba(11,31,53,0.12)',
    background: '#FFFFFF',
    padding: '10px 14px',
    fontSize: 14,
    color: '#0B1F35',
  };

  const hasBuraId = !!(buraId && buraId.trim());
  const dimmed = hasBuraId ? "opacity-50 pointer-events-none" : "";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* BURA ID lookup */}
      <div className="space-y-2">
        <div style={fieldLabelStyle}>BURA ID</div>
        <div className="flex gap-2">
          <Input
            placeholder="e.g. BSK-2024-001"
            style={inputStyle}
            className="w-full focus:ring-[4px] focus:ring-[rgba(45,108,163,0.12)] focus:border-[rgba(45,108,163,0.55)]"
            value={buraId ?? ""}
            onChange={(e) => setBuraId?.(e.target.value)}
          />
          {hasBuraId && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => setBuraId?.("")}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className={cn("space-y-2", dimmed)}>
        <div style={fieldLabelStyle}>
          Location <span style={{ color: 'rgba(11,31,53,0.35)', marginLeft: 4 }}>*</span>
        </div>
        <div className="flex gap-2">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                style={inputStyle}
                className="w-full justify-between text-sm font-normal focus:ring-[4px] focus:ring-[rgba(45,108,163,0.12)] focus:border-[rgba(45,108,163,0.55)]"
              >
                {actualLocation
                  ? croatianMarinas.find((marina) => marina.value === actualLocation)?.label
                  : "Select a marina..."}
                <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0 bg-white shadow-lg border" side="top">
              <div className="w-full">
                <Input
                  placeholder="Search marina..."
                  className="border-0 focus-visible:ring-0"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                />
                <div className="max-h-64 overflow-y-auto">
                  {filteredMarinas.length === 0 ? (
                    <div className="py-6 text-center text-sm">No marina found.</div>
                  ) : (
                    <div>
                      {filteredMarinas.map((marina) => (
                        <div
                          key={marina.value}
                          className="flex cursor-pointer items-center px-3 py-2 hover:bg-muted"
                          onClick={() => {
                            setActualLocation(marina.value);
                            setSearchValue("");
                            setOpen(false);
                          }}
                        >
                          {marina.label}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </PopoverContent>
          </Popover>
          {actualLocation && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => setActualLocation("")}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className={cn("space-y-2", dimmed)}>
        <div style={fieldLabelStyle}>
          Vessel Type <span style={{ color: 'rgba(11,31,53,0.35)', marginLeft: 4 }}>*</span>
        </div>
        <div className="flex gap-2">
          <Popover open={vesselOpen} onOpenChange={setVesselOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={vesselOpen}
                style={inputStyle}
                className="w-full justify-between text-sm font-normal focus:ring-[4px] focus:ring-[rgba(45,108,163,0.12)] focus:border-[rgba(45,108,163,0.55)]"
                type="button"
              >
                <span className="text-sm font-normal">
                  {vesselType[0] ?? "Select vessel type..."}
                </span>
                <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0 bg-white shadow-lg border" align="start" side="top">
              <div className="w-full">
                <Input
                  placeholder="Search vessel type..."
                  className="border-0 focus-visible:ring-0"
                  value={vesselSearch}
                  onChange={(e) => setVesselSearch(e.target.value)}
                />
                <div className="max-h-64 overflow-y-auto">
                  {filteredVesselTypes.length === 0 ? (
                    <div className="py-6 text-center text-sm">No vessel type found.</div>
                  ) : (
                    <div>
                      {filteredVesselTypes.map((type) => {
                        const isSelected = vesselType.includes(type);
                        return (
                          <div
                            key={type}
                            className={cn(
                              "flex cursor-pointer items-center px-3 py-2 hover:bg-muted",
                              isSelected && "bg-ocean-50 font-medium"
                            )}
                            onClick={() => {
                              setVesselType(isSelected ? [] : [type]);
                              setVesselOpen(false);
                            }}
                          >
                            <span className={cn("mr-2 text-xs", isSelected ? "opacity-100" : "opacity-0")}>✓</span>
                            {type}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </PopoverContent>
          </Popover>
          {vesselType.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => setVesselType([])}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div style={fieldLabelStyle}>
          Date Range <span style={{ color: 'rgba(11,31,53,0.35)', marginLeft: 4 }}>*</span>
        </div>
        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                style={inputStyle}
                className={cn(
                  "w-full justify-start text-left text-sm font-normal focus:ring-[4px] focus:ring-[rgba(45,108,163,0.12)] focus:border-[rgba(45,108,163,0.55)]",
                  !actualDateRange.from && !actualDateRange.to && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {actualDateRange.from ? (
                  actualDateRange.to ? (
                    <>
                      {format(actualDateRange.from, "LLL dd, y")} -{" "}
                      {format(actualDateRange.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(actualDateRange.from, "LLL dd, y")
                  )
                ) : (
                  <span>Select date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-white shadow-lg" align="start" side="top">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={actualDateRange.from}
                selected={{
                  from: actualDateRange.from,
                  to: actualDateRange.to,
                }}
                onSelect={(range) => {
                  if (range) {
                    setActualDateRange({
                      from: range.from,
                      to: range.to
                    });
                  }
                }}
                numberOfMonths={2}
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
          {actualDateRange.from && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => setActualDateRange({ from: undefined, to: undefined })}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Licenses Picker */}
      <div className={cn("space-y-2", dimmed)}>
          <div style={fieldLabelStyle}>
            Licenses <span style={{ color: 'rgba(11,31,53,0.35)', marginLeft: 4 }}>*</span>
          </div>
          <div className="flex gap-2">
            <Popover open={licenseOpen} onOpenChange={setLicenseOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={licenseOpen}
                  style={inputStyle}
                  className="w-full justify-between text-sm font-normal focus:ring-[4px] focus:ring-[rgba(45,108,163,0.12)] focus:border-[rgba(45,108,163,0.55)]"
                  type="button"
                >
                  <span className="text-sm font-normal">
                    {selectedLicenses.length > 0
                      ? `${selectedLicenses.length} license${selectedLicenses.length > 1 ? "s" : ""} selected`
                      : "Search licenses..."}
                  </span>
                  <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0 bg-white shadow-lg border" align="start" side="top">
                <div className="w-full">
                  <Input
                    placeholder="Search license..."
                    className="border-0 focus-visible:ring-0"
                    value={licenseSearch}
                    onChange={(e) => setLicenseSearch(e.target.value)}
                  />
                  <div className="max-h-64 overflow-y-auto">
                    {filteredLicenses.length === 0 ? (
                      <div className="py-6 text-center text-sm">No license found.</div>
                    ) : (
                      <div>
                        {filteredLicenses.map((license) => {
                          const isSelected = selectedLicenses.includes(license);
                          return (
                            <div
                              key={license}
                              className={cn(
                                "flex cursor-pointer items-center px-3 py-2 hover:bg-muted",
                                isSelected && "bg-ocean-50 font-medium"
                              )}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedLicenses(selectedLicenses.filter((l) => l !== license));
                                } else {
                                  setSelectedLicenses([...selectedLicenses, license]);
                                }
                              }}
                            >
                              <span className={cn("mr-2 text-xs", isSelected ? "opacity-100" : "opacity-0")}>✓</span>
                              {license}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            {selectedLicenses.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0"
                onClick={() => setSelectedLicenses([])}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

      {/* Role Filter */}
      <div className={cn("space-y-2", dimmed)}>
        <div style={fieldLabelStyle}>Role</div>
        <div className="flex gap-2">
          <Popover open={roleOpen} onOpenChange={setRoleOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={roleOpen}
                style={inputStyle}
                className="w-full justify-between text-sm font-normal focus:ring-[4px] focus:ring-[rgba(45,108,163,0.12)] focus:border-[rgba(45,108,163,0.55)]"
                type="button"
              >
                <span className="text-sm font-normal">
                  {selectedRoles.length > 0
                    ? selectedRoles.map((id) => crewRoles.find((r) => r.id === id)?.label ?? id).join(", ")
                    : "Any role..."}
                </span>
                <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0 bg-white shadow-lg border" align="start" side="top">
              <div className="w-full">
                <div className="max-h-64 overflow-y-auto">
                  {crewRoles.map((role) => {
                    const isSelected = selectedRoles.includes(role.id);
                    return (
                      <div
                        key={role.id}
                        className={cn(
                          "flex cursor-pointer items-center px-3 py-2 hover:bg-muted",
                          isSelected && "bg-ocean-50 font-medium"
                        )}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedRoles(selectedRoles.filter((r) => r !== role.id));
                          } else {
                            setSelectedRoles([...selectedRoles, role.id]);
                          }
                        }}
                      >
                        {isSelected && <span className="mr-2 text-xs">✓</span>}
                        {role.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            </PopoverContent>
          </Popover>
          {selectedRoles.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => setSelectedRoles([])}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

    </div>
  );
};

export default BasicSearchFields;