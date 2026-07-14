import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Upload, Save } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  listUserFilesWithUrls,
  getFileByType,
  type UserFile,
} from "@/utils/fileUtils";
import { toast } from "sonner";
import { roles, workLocations } from "@/data/profileSetupData";
import { updateSkipperInfo } from "@/integrations/supabase/util/skipper";
import { uploadDocuments } from "@/integrations/supabase/util";
interface ProfessionalInfoSectionProps {
  onSave?: () => void;
  className?: string;
}

const ProfessionalInfoSection = ({
  onSave,
  className = "",
}: ProfessionalInfoSectionProps) => {
  const { user, updateUserDataSilently } = useAuth();

  // Form state
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [yearsExperience, setYearsExperience] = useState("");
  const [previousCompanies, setPreviousCompanies] = useState("");
  const [insurancePolicy, setInsurancePolicy] = useState<File | null>(null);
  const [insuranceExpiry, setInsuranceExpiry] = useState<Date | null>(null);
  const [hasInsurance, setHasInsurance] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [insuranceUrl, setInsuranceUrl] = useState<string | null>(null);
  const [insuranceLoading, setInsuranceLoading] = useState(true);

  // Load existing data on component mount
  useEffect(() => {
    if (!user?.id) return;

    const loadUserData = async () => {
      setIsLoading(true);
      try {
        // Load basic user data
        setSelectedRoles(user.roles || []);
        setYearsExperience(user.years_experience || "");
        setPreviousCompanies(user.previous_companies || "");

        setSelectedRoles(user.roles || []);
        setSelectedLocations(user.work_locations || []);
        setYearsExperience(user.years_experience || "");
        setPreviousCompanies(user.previous_companies || "");
        setInsuranceExpiry(
            user.insurance_expiry
              ? new Date(user.insurance_expiry)
              : new Date()
        );
        setHasInsurance(
            typeof user.has_insurance === "boolean"
              ? user.has_insurance
              : Boolean(user.insurance_expiry)
        );
        if (user.available_dates.length > 0) {
            console.log(user.available_dates);
            setStartDate(new Date(user.available_dates[0]));
            setEndDate(
              new Date(
                user.available_dates[
                  user.available_dates.length - 1
                ]
              )
            );
        }
      } catch (error) {
        console.error("Error loading professional info:", error);
        toast.error("Failed to load professional information");
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [user?.id]);

  // Load insurance file
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!user?.id) {
        setInsuranceLoading(false);
        return;
      }
      try {
        const files: UserFile[] = user.documents;
        const insuranceFile = getFileByType(files, "insurance");

        if (!alive) return;
        setInsuranceUrl(insuranceFile?.url ?? null);
      } catch {
        if (!alive) return;
        setInsuranceUrl(null);
      } finally {
        if (alive) setInsuranceLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [user?.id]);

  const handleRoleChange = (value: string, checked: boolean) => {
    if (checked) {
      setSelectedRoles([...selectedRoles, value]);
    } else {
      setSelectedRoles(selectedRoles.filter((role) => role !== value));
    }
  };

  const handleLocationChange = (location: string, checked: boolean) => {
    if (checked) {
      setSelectedLocations([...selectedLocations, location]);
    } else {
      setSelectedLocations(selectedLocations.filter((loc) => loc !== location));
    }
  };

  const handleInsurancePolicyUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setInsurancePolicy(file);
      setHasInsurance(true);
    }
  };

  const handleSave = async () => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    setIsSaving(true);
    try {
      // available_dates array populated with all the dates
      let availableDates = [];
      if (startDate && endDate) {
        const startDateObj = new Date(startDate);
        const endDateObj = new Date(endDate);
        const currentDate = new Date(startDateObj);
        while (currentDate <= endDateObj) {
          availableDates.push(currentDate.toISOString().split("T")[0]);
          currentDate.setDate(currentDate.getDate() + 1);
        }
      }

      // Prepare the data for saving
      const professionalData: any = {
        id: user.id,
        roles: selectedRoles,
        work_locations: selectedLocations,
        years_experience: yearsExperience,
        previous_companies: previousCompanies,
        insurance: hasInsurance,
        insurance_expiry:
          insuranceExpiry && hasInsurance ? insuranceExpiry : null,
        available_dates: availableDates,
      };

      // Update skipper info directly without triggering loading state
      const result = await updateSkipperInfo(professionalData);
      if (!result.success) {
        throw new Error("Failed to update professional information");
      }

      // Handle document upload separately if needed
      if (insurancePolicy) {
        await uploadDocuments([{
          file: insurancePolicy,
          type: "insurance", // Insurance documents stored as proof_of_id type
        }], user.id);
      }

      // Update local user state to reflect changes immediately
      updateUserDataSilently({
        roles: selectedRoles,
        work_locations: selectedLocations,
        years_experience: yearsExperience,
        previous_companies: previousCompanies,
        has_insurance: hasInsurance,
        insurance_expiry: insuranceExpiry && hasInsurance ? insuranceExpiry : null,
        available_dates: availableDates,
      });

      toast.success("Professional information updated successfully!");
      onSave?.();
    } catch (error) {
      console.error("Error saving professional info:", error);
      toast.error("Failed to save professional information");
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid =
    selectedRoles.length > 0 &&
    selectedLocations.length > 0 &&
    yearsExperience.trim() !== "" &&
    startDate &&
    endDate &&
    ((hasInsurance && insuranceExpiry && (insurancePolicy || insuranceUrl)) || !hasInsurance);

  if (isLoading) {
    return (
      <div className={cn("space-y-8", className)}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative h-full flex flex-col", className)}>
      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto max-h-[60vh] px-5 pb-2">
        <div className="space-y-8">
          <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
            Professional Information
          </h3>
          <div className="space-y-6">
            {/* Roles Section */}
            <div className="space-y-3">
              <Label className="text-lg">
                What roles are you interested in? *
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roles.map((role) => (
                  <div key={role.id} className="flex items-center space-x-3">
                    <Checkbox
                      id={`role-${role.id}`}
                      checked={selectedRoles.includes(role.id)}
                      onCheckedChange={(checked) =>
                        handleRoleChange(role.id, checked as boolean)
                      }
                    />
                    <Label
                      htmlFor={`role-${role.id}`}
                      className="text-base cursor-pointer"
                    >
                      {role.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Experience Section */}
            <div className="space-y-3">
              <Label htmlFor="yearsExperience" className="text-lg">
                Years of professional experience in this role? *
              </Label>
              <Input
                id="yearsExperience"
                type="text"
                value={yearsExperience}
                onChange={(e) => setYearsExperience(e.target.value)}
                placeholder="e.g. 5 years"
                required
                className="h-14 text-base rounded-xl border-gray-300 text-black"
              />
            </div>

            {/* Previous Companies Section */}
            <div className="space-y-3">
              <Label htmlFor="previousCompanies" className="text-lg">
                Notable companies or charters you've worked for (Optional)
              </Label>
              <Textarea
                id="previousCompanies"
                value={previousCompanies}
                onChange={(e) => setPreviousCompanies(e.target.value)}
                placeholder="List any notable companies or charter operations you've worked with"
                className="min-h-32 text-base rounded-xl border-gray-300 text-black"
              />
            </div>

            {/* Work Locations Section */}
            <div className="space-y-3">
              <Label className="text-lg">Where would you like to work? *</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {workLocations.map((location) => (
                  <div key={location} className="flex items-center space-x-3">
                    <Checkbox
                      id={`location-${location}`}
                      checked={selectedLocations.includes(location)}
                      onCheckedChange={(checked) =>
                        handleLocationChange(location, checked as boolean)
                      }
                    />
                    <Label
                      htmlFor={`location-${location}`}
                      className="text-base cursor-pointer"
                    >
                      {location}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability Section */}
            <div className="space-y-3">
              <Label className="text-lg">Availability *</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate" className="text-sm">
                    Start Date
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={
                      startDate ? startDate.toISOString().split("T")[0] : ""
                    }
                    onChange={(e) =>
                      setStartDate(
                        e.target.value ? new Date(e.target.value) : null
                      )
                    }
                    required
                    className="h-12 text-base rounded-xl border-gray-300 text-black"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate" className="text-sm">
                    End Date
                  </Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate ? endDate.toISOString().split("T")[0] : ""}
                    onChange={(e) =>
                      setEndDate(
                        e.target.value ? new Date(e.target.value) : null
                      )
                    }
                    required
                    className="h-12 text-base rounded-xl border-gray-300 text-black"
                  />
                </div>
              </div>
            </div>

            {/* Insurance Section */}
            <div className="space-y-4 border border-gray-200 rounded-xl p-4 md:p-6">
              <Label className="text-lg font-medium">Insurance Policy</Label>

              <div className="space-y-6">
                {/* Has Insurance Option */}
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="has-insurance"
                      checked={hasInsurance}
                      onCheckedChange={(checked) =>
                        setHasInsurance(checked as boolean)
                      }
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Label
                        htmlFor="has-insurance"
                        className="text-base cursor-pointer leading-relaxed"
                      >
                        I have an insurance policy
                      </Label>
                    </div>
                  </div>

                  {/* Insurance Upload Section - Only show when has insurance is checked */}
                  {hasInsurance && (
                    <div className="ml-6 space-y-4 ">
                      {/* File Upload */}
                      <div className="space-y-3">
                        <Label
                          htmlFor="insurance-upload"
                          className="text-sm text-gray-600 block"
                        >
                          Upload PDF or photo of your insurance
                        </Label>

                        {/* Mobile-optimized file upload */}
                        <div className="space-y-3">
                          <Input
                            id="insurance-upload"
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg"
                            className="w-full text-sm"
                            onChange={handleInsurancePolicyUpload}
                          />
                          <Button
                            type="button"
                            size="sm"
                            className="w-full sm:w-auto gap-2"
                          >
                            <Upload size={16} />
                            Upload
                          </Button>
                        </div>

                        {/* Upload Status */}
                        {insurancePolicy && (
                          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                            <p className="text-sm text-green-700 font-medium">
                              ✓ File uploaded: {insurancePolicy.name}
                            </p>
                          </div>
                        )}

                        {/* Existing File Status */}
                        <div className="text-sm">
                          {insuranceLoading ? (
                            <p className="text-gray-500 italic">
                              Checking for existing insurance…
                            </p>
                          ) : insuranceUrl ? (
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                              <a
                                href={insuranceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 underline font-medium"
                              >
                                📄 View insurance on file
                              </a>
                            </div>
                          ) : (
                            <p className="text-gray-500 italic">
                              No insurance file on record yet
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Expiry Date */}
                      <div className="space-y-3">
                        <Label
                          htmlFor="expiry-date"
                          className="text-sm text-gray-600 block"
                        >
                          Expiry Date
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              id="expiry-date"
                              variant="outline"
                              className="w-full justify-start text-left font-normal text-black h-12 px-3"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                              <span className="truncate">
                                {insuranceExpiry
                                  ? format(insuranceExpiry, "MMM dd, yyyy")
                                  : "Select expiry date"}
                              </span>
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={insuranceExpiry || undefined}
                              onSelect={(date) => setInsuranceExpiry(date)}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  )}
                </div>

                {/* No Insurance Option */}
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="no-insurance"
                    checked={!hasInsurance}
                    onCheckedChange={(checked) =>
                      setHasInsurance(!(checked as boolean))
                    }
                    className="mt-1"
                  />
                  <Label
                    htmlFor="no-insurance"
                    className="text-base cursor-pointer leading-relaxed"
                  >
                    No, I do not have an insurance. I would like to generate one
                    with BuraCrew
                  </Label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed button outside scrollable area */}
      <div className="absolute bottom-4 right-4 z-10">
        <Button
          onClick={handleSave}
          disabled={!isFormValid || isSaving}
          className="gap-2"
        >
          <Save size={16} />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};

export default ProfessionalInfoSection;
