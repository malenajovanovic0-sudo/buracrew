import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, Check, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  listUserFilesWithUrls,
  getFileByType,
  type UserFile,
  type FileKey,
} from "@/utils/fileUtils";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { updateSkipperInfo } from "@/integrations/supabase/util/skipper";
import { uploadDocuments } from "@/integrations/supabase/util";

interface SectionTemplateProps {
  onSave?: () => void;
  className?: string;
}

/*
skipper license [select]
license document [file]

other licenses [array]
other certificates [array]

vessel experience [checkboxes]

teaching experience [yes/no]
*/

const LicensesSection = ({ onSave, className = "" }: SectionTemplateProps) => {
  const { user, updateUserDataSilently } = useAuth();

  // Form state - ADD YOUR FIELDS HERE
  const [skipperLicense, setSkipperLicense] = useState("");
  const [licenseDocument, setLicenseDocument] = useState<File | null>(null);

  const [otherLicenses, setOtherLicenses] = useState<string[]>([]);
  const [otherCertificates, setOtherCertificates] = useState<string[]>([]);
  const [newCertificateItem, setNewCertificateItem] = useState("");
  const [newLicenseItem, setNewLicenseItem] = useState("");

  const [vesselExperience, setVesselExperience] = useState<string[]>([]);

  const [teachingExperience, setTeachingExperience] = useState(false);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadFileUrl, setUploadFileUrl] = useState<string | null>(null);

  // comma seperated values
  const csvToArray = (v?: string | null): string[] =>
    typeof v === "string"
      ? v.split(",").map(s => s.trim()).filter(Boolean)
      : [];

  const asStringArray = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

  // Load existing data on component mount
  useEffect(() => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      setSkipperLicense(user?.skipper_license ?? "");
      setOtherLicenses(csvToArray(user?.other_licenses));
      setOtherCertificates(csvToArray(user?.other_certifications));
      setVesselExperience(asStringArray(user?.vessel_experience));
      setTeachingExperience(Boolean(user?.teaching_experience));
    } catch (error) {
      console.error("Error loading section data:", error);
      toast.error("Failed to load section information");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Load existing files
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!user?.id) return;
      try {
        const uploadFileData = user?.documents
          ? getFileByType(user.documents, "license")
          : null;
        if (!alive) return;
        setUploadFileUrl(uploadFileData?.url ?? null);
      } catch {
        if (!alive) return;
        setUploadFileUrl(null);
      }
    })();
    return () => { alive = false; };
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    setIsSaving(true);
    try {
      // Prepare the data for saving to skipper_info
      const sectionData: any = {
        id: user.id,
        skipper_license: skipperLicense || null,
        other_licenses: otherLicenses.length ? otherLicenses.join(", ") : null,
        other_certifications: otherCertificates.length ? otherCertificates.join(", ") : null,
        vessel_experience: vesselExperience,
        teaching_experience: teachingExperience,
      };

      // Update skipper info directly without triggering loading state
      const result = await updateSkipperInfo(sectionData);
      if (!result.success) {
        throw new Error("Failed to update license information");
      }

      // Handle document upload separately if needed
      if (licenseDocument) {
        await uploadDocuments([{
          file: licenseDocument,
          type: "license",
        }], user.id);
      }

      // Update local user state to reflect changes immediately
      updateUserDataSilently({
        skipper_license: skipperLicense || null,
        other_licenses: otherLicenses.length ? otherLicenses.join(", ") : null,
        other_certifications: otherCertificates.length ? otherCertificates.join(", ") : null,
        vessel_experience: vesselExperience,
        teaching_experience: teachingExperience,
      });

      toast.success("License information updated successfully!");
      onSave?.();
    } catch (error) {
      console.error("Error saving section:", error);
      toast.error("Failed to save section information");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLicenseDocument(e.target.files[0]);
    }
  };

  // Array field helpers for licenses
  const addLicenseItem = () => {
    if (
      newLicenseItem.trim() &&
      !otherLicenses.includes(newLicenseItem.trim())
    ) {
      setOtherLicenses([...otherLicenses, newLicenseItem.trim()]);
      setNewLicenseItem("");
    }
  };

  const removeLicenseItem = (index: number) => {
    setOtherLicenses(otherLicenses.filter((_, i) => i !== index));
  };

  // Array field helpers for certificates
  const addCertificateItem = () => {
    if (
      newCertificateItem.trim() &&
      !otherCertificates.includes(newCertificateItem.trim())
    ) {
      setOtherCertificates([...otherCertificates, newCertificateItem.trim()]);
      setNewCertificateItem("");
    }
  };

  const removeCertificateItem = (index: number) => {
    setOtherCertificates(otherCertificates.filter((_, i) => i !== index));
  };

  const isFormValid =
    ((skipperLicense !== "N/A" &&
      (licenseDocument || uploadFileUrl)) || skipperLicense === "N/A") && vesselExperience.length > 0;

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
      <div className="flex-1 overflow-y-auto max-h-[60vh] pr-2">
        <div className="space-y-8">
          <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
            Licenses
          </h3>
          {/* Main Section */}
          <div className="space-y-6">
            {/* Skipper License */}
            <div className="space-y-3">
              <Label htmlFor="selectField" className="text-lg">
                Skipper License *
              </Label>
              <Select
                value={skipperLicense}
                onValueChange={setSkipperLicense}
                required
              >
                <SelectTrigger className="h-14 text-base rounded-xl border-gray-300 text-black">
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="N/A">N/A</SelectItem>
                  <SelectItem value="B Category">B Category</SelectItem>
                  <SelectItem value="C Category">C Category</SelectItem>
                  <SelectItem value="Yacht Master A">Yacht Master A</SelectItem>
                  <SelectItem value="Yacht Master B">Yacht Master B</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* License File */}
            <div className="space-y-3">
              <Label htmlFor="uploadFile" className="text-lg">
                License File{" "}
                {uploadFileUrl || licenseDocument ? "(Already uploaded)" : ""}
              </Label>
              <div className="flex items-center gap-4">
                <Input
                  id="uploadFile"
                  type="file"
                  onChange={handleFileChange}
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="h-14 text-base rounded-xl border-gray-300"
                />
                {(uploadFileUrl || licenseDocument) && (
                  <Check className="h-6 w-6 text-green-500" />
                )}
              </div>
              {(uploadFileUrl || licenseDocument) && (
                <a
                  href={
                    licenseDocument
                      ? URL.createObjectURL(licenseDocument)
                      : uploadFileUrl
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline text-sm"
                >
                  {"View uploaded document"}
                </a>
              )}
            </div>

            {/*subsection other */}

            <div className="space-y-6">
              <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
                Other
              </h3>

              {/* Add more fields here */}
              {/* Other Licenses */}
              <div className="space-y-3">
                <Label className="text-lg">Other Licenses (Optional)</Label>
                <div className="flex gap-2">
                  <Input
                    value={newLicenseItem}
                    onChange={(e) => setNewLicenseItem(e.target.value)}
                    placeholder="Add a license"
                    className="h-12 text-base rounded-xl border-gray-300 text-black"
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLicenseItem())}
                  />
                  <Button
                    type="button"
                    onClick={addLicenseItem}
                    disabled={!newLicenseItem.trim()}
                    className="h-12 px-6"
                  >
                    Add
                  </Button>
                </div>
                {otherLicenses.length > 0 && (
                  <div className="space-y-2">
                    {otherLicenses.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-gray-700 p-3 rounded-xl"
                      >
                        <span className="text-sm">{item}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeLicenseItem(index)}
                          className="h-8 w-8 p-0"
                        >
                          <X size={16} />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Other Certifications */}
              <div className="space-y-3">
                <Label className="text-lg">
                  Other Certifications (Optional)
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={newCertificateItem}
                    onChange={(e) => setNewCertificateItem(e.target.value)}
                    placeholder="Add a certification"
                    className="h-12 text-base rounded-xl border-gray-300 text-black"
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCertificateItem())}
                  />
                  <Button
                    type="button"
                    onClick={addCertificateItem}
                    disabled={!newCertificateItem.trim()}
                    className="h-12 px-6"
                  >
                    Add
                  </Button>
                </div>
                {otherCertificates.length > 0 && (
                  <div className="space-y-2">
                    {otherCertificates.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-gray-700 p-3 rounded-xl"
                      >
                        <span className="text-sm">{item}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCertificateItem(index)}
                          className="h-8 w-8 p-0"
                        >
                          <X size={16} />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {/* Vessel Experience */}
            <div className="space-y-3">
              <Label className="text-lg">Vessel Experience *</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="vessel-sailboat-under-50"
                    checked={vesselExperience.includes("Sail boat under 50 feet")}
                    onCheckedChange={(checked) => {
                      const isChecked = checked === true;
                      if (isChecked) {
                        setVesselExperience(prev => Array.from(new Set([...prev, "Sail boat under 50 feet"])));
                      } else {
                        setVesselExperience(prev => prev.filter(exp => exp !== "Sail boat under 50 feet"));
                      }
                    }}
                  />
                  <Label
                    htmlFor="vessel-sailboat-under-50"
                    className="cursor-pointer"
                  >
                    Sail boat under 50 feet
                  </Label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="vessel-sailboat-over-50"
                    checked={vesselExperience.includes("Sail boat over 50 feet")}
                    onCheckedChange={(checked) => {
                      const isChecked = checked === true;
                      if (isChecked) {
                        setVesselExperience(prev => Array.from(new Set([...prev, "Sail boat over 50 feet"])));
                      } else {
                        setVesselExperience(prev => prev.filter(exp => exp !== "Sail boat over 50 feet"));
                      }
                    }}
                  />
                  <Label
                    htmlFor="vessel-sailboat-over-50"
                    className="cursor-pointer"
                  >
                    Sail boat over 50 feet
                  </Label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="vessel-catamaran-under-50"
                    checked={vesselExperience.includes("Catamaran under 50 feet")}
                    onCheckedChange={(checked) => {
                      const isChecked = checked === true;
                      if (isChecked) {
                        setVesselExperience(prev => Array.from(new Set([...prev, "Catamaran under 50 feet"])));
                      } else {
                        setVesselExperience(prev => prev.filter(exp => exp !== "Catamaran under 50 feet"));
                      }
                    }}
                  />
                  <Label
                    htmlFor="vessel-catamaran-under-50"
                    className="cursor-pointer"
                  >
                    Catamaran under 50 feet
                  </Label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="vessel-catamaran-over-50"
                    checked={vesselExperience.includes("Catamaran over 50 feet")}
                    onCheckedChange={(checked) => {
                      const isChecked = checked === true;
                      if (isChecked) {
                        setVesselExperience(prev => Array.from(new Set([...prev, "Catamaran over 50 feet"])));
                      } else {
                        setVesselExperience(prev => prev.filter(exp => exp !== "Catamaran over 50 feet"));
                      }
                    }}
                  />
                  <Label
                    htmlFor="vessel-catamaran-over-50"
                    className="cursor-pointer"
                  >
                    Catamaran over 50 feet
                  </Label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="vessel-motor-under-40"
                    checked={vesselExperience.includes("Motor yacht under 40 feet")}
                    onCheckedChange={(checked) => {
                      const isChecked = checked === true;
                      if (isChecked) {
                        setVesselExperience(prev => Array.from(new Set([...prev, "Motor yacht under 40 feet"])));
                      } else {
                        setVesselExperience(prev => prev.filter(exp => exp !== "Motor yacht under 40 feet"));
                      }
                    }}
                  />
                  <Label
                    htmlFor="vessel-motor-under-40"
                    className="cursor-pointer"
                  >
                    Motor yacht under 40 feet
                  </Label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="vessel-motor-over-40"
                    checked={vesselExperience.includes("Motor yacht over 40 feet")}
                    onCheckedChange={(checked) => {
                      const isChecked = checked === true;
                      if (isChecked) {
                        setVesselExperience(prev => Array.from(new Set([...prev, "Motor yacht over 40 feet"])));
                      } else {
                        setVesselExperience(prev => prev.filter(exp => exp !== "Motor yacht over 40 feet"));
                      }
                    }}
                  />
                  <Label
                    htmlFor="vessel-motor-over-40"
                    className="cursor-pointer"
                  >
                    Motor yacht over 40 feet
                  </Label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="vessel-other"
                    checked={vesselExperience.includes("Other")}
                    onCheckedChange={(checked) => {
                      const isChecked = checked === true;
                      if (isChecked) {
                        setVesselExperience(prev => Array.from(new Set([...prev, "Other"])));
                      } else {
                        setVesselExperience(prev => prev.filter(exp => exp !== "Other"));
                      }
                    }}
                  />
                  <Label htmlFor="vessel-other" className="cursor-pointer">
                    Other
                  </Label>
                </div>
              </div>
            </div>

            {/* Teaching Experience */}
            <div className="space-y-3">
              <Label className="text-lg">Teaching Experience *</Label>
              <RadioGroup
                value={teachingExperience ? "yes" : "no"}
                onValueChange={(value) =>
                  setTeachingExperience(value === "yes")
                }
                className="flex gap-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="teaching-yes" />
                  <Label htmlFor="teaching-yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="teaching-no" />
                  <Label htmlFor="teaching-no">No</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed button outside scrollable area */}
      <div className="absolute bottom-4 right-4 z-10">
        <Button onClick={handleSave} disabled={isSaving || !isFormValid} className="gap-2">
          <Save size={16} />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};

export default LicensesSection;
