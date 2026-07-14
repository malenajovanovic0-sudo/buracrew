import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Upload } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { listUserFilesWithUrls, getFileByType, type UserFile } from "@/utils/fileUtils";


interface ProfessionalInfoStepProps {
  selectedRoles: string[];
  setSelectedRoles: (roles: string[]) => void;
  selectedLocations: string[];
  setSelectedLocations: (locations: string[]) => void;
  roles: { id: string; label: string }[];
  workLocations: string[];
  yearsExperience: string;
  setYearsExperience: (years: string) => void;
  previousCompanies: string;
  setPreviousCompanies: (companies: string) => void;
  insurancePolicy?: File | null;
  setInsurancePolicy?: (file: File | null) => void;
  insuranceExpiry?: Date | null;
  setInsuranceExpiry?: (date: Date | null) => void;
  hasInsurance?: boolean;
  setHasInsurance?: (hasInsurance: boolean) => void;
  setIsValid: (isValid: boolean) => void;
}

const ProfessionalInfoStep = ({
  selectedRoles,
  setSelectedRoles,
  selectedLocations,
  setSelectedLocations,
  roles,
  workLocations,
  yearsExperience,
  setYearsExperience,
  previousCompanies,
  setPreviousCompanies,
  insurancePolicy = null,
  setInsurancePolicy = () => { },
  insuranceExpiry = null,
  setInsuranceExpiry = () => { },
  hasInsurance = false,
  setHasInsurance = () => { },
  setIsValid,
}: ProfessionalInfoStepProps) => {
  const [isValidForm, setIsValidForm] = useState(false);
  const { user } = useAuth();
  const [insuranceUrl, setInsuranceUrl] = useState<string | null>(null);
  const [insuranceLoading, setInsuranceLoading] = useState(true);


  useEffect(() => {
    let alive = true;
    (async () => {
      if (!user?.id) {
        setInsuranceLoading(false);
        return;
      }
      try {
        const files: UserFile[] = await listUserFilesWithUrls(user.id);
        const insuranceFile =
          getFileByType(files, "insurance") ??
          files.find(f => f.name.toLowerCase().startsWith("insurance"));

        if (!alive) return;
        setInsuranceUrl(insuranceFile?.url ?? null);
      } catch {
        if (!alive) return;
        setInsuranceUrl(null);
      } finally {
        if (alive) setInsuranceLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [user?.id]);


  useEffect(() => {
    // Check if all required fields are filled
    const isValid =
      selectedRoles.length > 0 &&
      selectedLocations.length > 0 &&
      yearsExperience.trim() !== "";

    setIsValidForm(isValid);
    setIsValid(isValid);
  }, [selectedRoles, selectedLocations, yearsExperience, setIsValid]);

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

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold mb-6">Professional Information</h2>
      <p className="text-sm text-gray-500 mb-4">
        Fields marked with * are required. Other fields are optional.
      </p>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-lg">What roles are you interested in? *</Label>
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
            className="h-14 text-base rounded-xl border-gray-300"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="previousCompanies" className="text-lg">
            Notable companies or charters you've worked for (Optional)
          </Label>
          <Textarea
            id="previousCompanies"
            value={previousCompanies}
            onChange={(e) => setPreviousCompanies(e.target.value)}
            placeholder="List any notable companies or charter operations you've worked with"
            className="min-h-32 text-base rounded-xl border-gray-300"
          />
        </div>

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

        <div className="space-y-3 border border-gray-200 rounded-xl p-6">
          <Label className="text-lg font-medium">Insurance Policy</Label>

          <div className="space-y-4 mt-3">
            <div className="flex items-start space-x-3">
              <Checkbox
                id="has-insurance"
                checked={hasInsurance}
                onCheckedChange={(checked) =>
                  setHasInsurance(checked as boolean)
                }
              />
              <div className="space-y-2">
                <Label
                  htmlFor="has-insurance"
                  className="text-base cursor-pointer"
                >
                  I have an insurance policy
                </Label>

                {hasInsurance && (
                  <div className="pl-1 space-y-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="insurance-upload"
                        className="text-sm text-gray-600"
                      >
                        Upload PDF or photo of your insurance
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="insurance-upload"
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          className="max-w-md"
                          onChange={handleInsurancePolicyUpload}
                        />
                        <Button type="button" size="sm" className="gap-2">
                          <Upload size={16} />
                          Upload
                        </Button>
                      </div>
                      {insurancePolicy && (
                        <p className="text-sm text-green-600">
                          File uploaded: {insurancePolicy.name}
                        </p>
                      )}
                      <div className="mt-1">
                        {insuranceLoading ? (
                          <p className="text-sm text-muted-foreground">Checking for existing insurance…</p>
                        ) : insuranceUrl ? (
                          <a
                            href={insuranceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 underline"
                          >
                            View insurance on file
                          </a>
                        ) : (
                          <p className="text-sm text-muted-foreground italic">
                            No insurance file on record yet
                          </p>
                        )}
                      </div>

                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="expiry-date"
                        className="text-sm text-gray-600"
                      >
                        Expiry Date
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            id="expiry-date"
                            variant="outline"
                            className="w-full md:w-[240px] justify-start text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {insuranceExpiry
                              ? format(insuranceExpiry, "PPP")
                              : "Select expiry date"}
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
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="no-insurance"
                checked={!hasInsurance}
                onCheckedChange={(checked) =>
                  setHasInsurance(!(checked as boolean))
                }
              />
              <Label
                htmlFor="no-insurance"
                className="text-base cursor-pointer"
              >
                No, I do not have an insurance. I would like to generate one
                with BuraCrew
              </Label>
            </div>
          </div>
        </div>
      </div>

      {!isValidForm && (
        <p className="text-red-500 text-sm mt-4">
          Please fill in all required fields before proceeding
        </p>
      )}
    </div>
  );
};

export default ProfessionalInfoStep;
