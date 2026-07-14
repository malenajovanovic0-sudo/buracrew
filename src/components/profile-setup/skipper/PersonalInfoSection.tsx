import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, Check, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  listUserFilesWithUrls,
  getFileByType,
  type UserFile,
} from "@/utils/fileUtils";
import { toast } from "sonner";
import { languages, educationLevels } from "@/data/profileSetupData";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  updateSkipperInfo
} from "@/integrations/supabase/util/skipper";
import { uploadDocuments } from "@/integrations/supabase/util";

interface PersonalInfoSectionProps {
  onSave?: () => void;
  className?: string;
}

const PersonalInfoSection = ({
  onSave,
  className = "",
}: PersonalInfoSectionProps) => {
  const { user, updateUserDataSilently } = useAuth();

  // Personal Info Form state
  const [spokenLanguages, setSpokenLanguages] = useState<string[]>([]);
  const [educationLevel, setEducationLevel] = useState("");
  const [educationalCertifications, setEducationalCertifications] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [bookingPartners, setBookingPartners] = useState<string[]>([]);
  const [bookingPartnerInput, setBookingPartnerInput] = useState("");

  // Preferences state
  const [isSmoker, setIsSmoker] = useState<"yes" | "no" | "">("");
  const [allowsKids, setAllowsKids] = useState<"yes" | "no" | "">("");
  const [allowsPets, setAllowsPets] = useState<"yes" | "no" | "">("");
  const [lgbtqFriendly, setLgbtqFriendly] = useState<"yes" | "no" | "">("");
  const [hasVisibleTattoos, setHasVisibleTattoos] = useState<"yes" | "no" | "">(
    ""
  );

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);

  // Load existing data on component mount
  useEffect(() => {
    if (!user?.id) return;

    const loadUserData = async () => {
      setIsLoading(true);
      try {
        if (user) {
          setSpokenLanguages(user.spoken_languages || []);
          setEducationLevel(user.education_level || "");
          setEducationalCertifications(user.educational_certifications || "");
          setBookingPartners(user.booking_partners || []);

          // Load preferences from the JSON preferences field
          const preferences = user.preferences as any;
          if (preferences) {
            // Handle both boolean and string formats for backward compatibility
            setIsSmoker(
              typeof preferences.is_smoker === "boolean"
                ? preferences.is_smoker
                  ? "yes"
                  : "no"
                : preferences.is_smoker || ""
            );
            setAllowsKids(
              typeof preferences.allows_kids === "boolean"
                ? preferences.allows_kids
                  ? "yes"
                  : "no"
                : preferences.allows_kids || ""
            );
            setAllowsPets(
              typeof preferences.allows_pets === "boolean"
                ? preferences.allows_pets
                  ? "yes"
                  : "no"
                : preferences.allows_pets || ""
            );
            setLgbtqFriendly(
              typeof preferences.lgbtq_friendly === "boolean"
                ? preferences.lgbtq_friendly
                  ? "yes"
                  : "no"
                : preferences.lgbtq_friendly || ""
            );
            setHasVisibleTattoos(
              typeof preferences.has_visible_tattoos === "boolean"
                ? preferences.has_visible_tattoos
                  ? "yes"
                  : "no"
                : preferences.has_visible_tattoos || ""
            );
          }
        }
      } catch (error) {
        console.error("Error loading personal info:", error);
        toast.error("Failed to load personal information");
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [user?.id]);

  // Load profile photo from storage
  useEffect(() => {
    let alive = true;

    (async () => {
      if (!user?.id) {
        setProfilePhotoUrl(null);
        return;
      }
      try {
        const files: UserFile[] = await listUserFilesWithUrls(user.id);
        const photo = getFileByType(files, "profile_photo");
        if (!alive) return;
        setProfilePhotoUrl(photo?.url ?? null);
      } catch {
        if (!alive) return;
        setProfilePhotoUrl(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, [user?.id]);

  // Handle local file preview
  useEffect(() => {
    if (profilePhoto && profilePhoto.type?.startsWith("image/")) {
      const url = URL.createObjectURL(profilePhoto);
      setLocalPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setLocalPreviewUrl(null);
  }, [profilePhoto]);

  const handleLanguageChange = (language: string, checked: boolean) => {
    if (checked) {
      setSpokenLanguages([...spokenLanguages, language]);
    } else {
      setSpokenLanguages(spokenLanguages.filter((lang) => lang !== language));
    }
  };

  const handleAddBookingPartner = () => {
    const value = bookingPartnerInput.trim();
    if (!value) return;
    if (bookingPartners.includes(value)) {
      toast.error("This partner is already added");
      return;
    }
    setBookingPartners([...bookingPartners, value]);
    setBookingPartnerInput("");
  };

  const handleRemoveBookingPartner = (partner: string) => {
    setBookingPartners(bookingPartners.filter((p) => p !== partner));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProfilePhoto(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    // profile photo is required
    if (!profilePhotoUrl && !profilePhoto) {
      toast.error("A profile photo is required.");
      return;
    }

    setIsSaving(true);
    try {
      // update skipper_info directly without triggering loading state
      const result = await updateSkipperInfo({
        id: user.id,
        spoken_languages: spokenLanguages,
        education_level: educationLevel,
        educational_certifications: educationalCertifications,
        booking_partners: bookingPartners,
        preferences: {
          is_smoker: isSmoker === "yes",
          allows_kids: allowsKids === "yes",
          allows_pets: allowsPets === "yes",
          lgbtq_friendly: lgbtqFriendly === "yes",
          has_visible_tattoos: hasVisibleTattoos === "yes",
        },
      });

      if (!result.success) {
        throw new Error("Failed to update personal information");
      }

      // then upload new profile photo to storage
      if (profilePhoto) {
        if (!profilePhoto.type?.startsWith("image/")) {
          throw new Error("Profile photo must be an image.");
        }
        if (profilePhoto.size > 5 * 1024 * 1024) {
          throw new Error("Profile photo must be under 5MB.");
        }

        const up = await uploadDocuments(
          [{ file: profilePhoto, type: "profile_photo" }],
          user.id
        );
        if (!up.success) throw new Error(up.error || "Failed to upload profile photo");
      }

      // refresh the signed URL so the UI shows the latest photo
      const files: UserFile[] = await listUserFilesWithUrls(user.id);
      const photo = getFileByType(files, "profile_photo");
      setProfilePhotoUrl(photo?.url ?? null);
      setProfilePhoto(null);
      setLocalPreviewUrl(null);

      // Update local user state to reflect changes immediately
      updateUserDataSilently({
        spoken_languages: spokenLanguages,
        education_level: educationLevel,
        educational_certifications: educationalCertifications,
        booking_partners: bookingPartners,
        preferences: {
          is_smoker: isSmoker === "yes",
          allows_kids: allowsKids === "yes",
          allows_pets: allowsPets === "yes",
          lgbtq_friendly: lgbtqFriendly === "yes",
          has_visible_tattoos: hasVisibleTattoos === "yes",
        },
      });

      toast.success("Personal information updated successfully!");
      onSave?.();
    } catch (error: any) {
      console.error("Error saving personal info:", error);
      toast.error(error?.message || "Failed to save personal information");
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid =
    spokenLanguages.length > 0 &&
    educationLevel !== "" &&
    isSmoker !== "" &&
    allowsKids !== "" &&
    allowsPets !== "" &&
    lgbtqFriendly !== "" &&
    hasVisibleTattoos !== "" &&
    (profilePhoto || profilePhotoUrl);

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
      <div className="flex-1 overflow-y-auto max-h-[60vh] pr-2 pb-2">
        <div className="space-y-8">
          {/* Personal Information Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
              Personal Information
            </h3>

            <div className="space-y-3">
              <Label className="text-lg">Languages Spoken *</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {languages.map((language) => (
                  <div key={language} className="flex items-center space-x-3">
                    <Checkbox
                      id={`language-${language}`}
                      checked={spokenLanguages.includes(language)}
                      onCheckedChange={(checked) =>
                        handleLanguageChange(language, checked as boolean)
                      }
                    />
                    <Label
                      htmlFor={`language-${language}`}
                      className="text-base cursor-pointer"
                    >
                      {language}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="educationLevel" className="text-lg">
                Education Level *
              </Label>
              <Select
                value={educationLevel}
                onValueChange={setEducationLevel}
                required
              >
                <SelectTrigger className="h-14 text-base rounded-xl border-gray-300 text-black">
                  <SelectValue placeholder="Select your education level" />
                </SelectTrigger>
                <SelectContent>
                  {educationLevels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label htmlFor="educationalCertifications" className="text-lg">
                Other Educational Certifications (Optional)
              </Label>
              <Textarea
                id="educationalCertifications"
                value={educationalCertifications}
                onChange={(e) => setEducationalCertifications(e.target.value)}
                placeholder="List any other relevant certifications you have"
                className="min-h-32 text-base rounded-xl border-gray-300 text-black"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="bookingPartners" className="text-lg uppercase tracking-wider">
                CREW PARTNERS
              </Label>
              <p className="text-sm text-gray-500 whitespace-pre-line">
                Work best with someone specific? Add their BuraCrew ID to show that you can be booked together as a crew pair.
                Format: <span className="font-medium">Full name - BURA_ID</span>
              </p>
              <div className="flex items-center gap-2">
                <Input
                  id="bookingPartners"
                  value={bookingPartnerInput}
                  onChange={(e) => setBookingPartnerInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddBookingPartner();
                    }
                  }}
                  placeholder="e.g. Jane Doe - BURA-123456"
                  className="h-14 text-base rounded-xl border-gray-300 text-black"
                />
                <Button
                  type="button"
                  onClick={handleAddBookingPartner}
                  disabled={!bookingPartnerInput.trim()}
                  className="h-14 gap-2"
                >
                  <Plus size={16} />
                  Add
                </Button>
              </div>
              {bookingPartners.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {bookingPartners.map((partner) => (
                    <span
                      key={partner}
                      className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-800"
                    >
                      {partner}
                      <button
                        type="button"
                        onClick={() => handleRemoveBookingPartner(partner)}
                        className="text-gray-500 hover:text-red-500"
                        aria-label={`Remove ${partner}`}
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {/* Visual Text Edit Request Mock View */}
              {bookingPartners.some(p => p.includes("Pino Campanello")) && (
                <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <h4 className="text-sm font-bold uppercase tracking-wider mb-2">CREW PARTNERS</h4>
                  <p className="text-sm text-gray-700 whitespace-pre-line">
                    Pino Campanello - BURA-NMRQXR-438405
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label htmlFor="profilePhoto" className="text-lg">
                Profile Photo {profilePhotoUrl ? "(Already uploaded)" : "*"}
              </Label>
              <div className="flex items-center gap-4">
                <Input
                  id="profilePhoto"
                  type="file"
                  onChange={handleFileChange}
                  accept=".jpg,.jpeg,.png"
                  required={!profilePhoto && !profilePhotoUrl}
                  className="h-14 text-base rounded-xl border-gray-300"
                />
                {(profilePhoto || profilePhotoUrl) && (
                  <Check className="h-6 w-6 text-green-500" />
                )}
              </div>
              {(localPreviewUrl || profilePhotoUrl) && (
                <a
                  href={localPreviewUrl ?? profilePhotoUrl!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline text-sm"
                >
                  {profilePhoto?.name || "View profile photo"}
                </a>
              )}
              <p className="text-sm text-gray-500">
                Please upload a clear, professional photo of yourself
              </p>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
              Preferences
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Are you a smoker? *</Label>
                <RadioGroup
                  value={isSmoker}
                  onValueChange={(value) => setIsSmoker(value as "yes" | "no")}
                  required
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="smoker-yes" />
                      <Label htmlFor="smoker-yes">Yes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="smoker-no" />
                      <Label htmlFor="smoker-no">No</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Are you comfortable with kids onboard? *</Label>
                <RadioGroup
                  value={allowsKids}
                  onValueChange={(value) =>
                    setAllowsKids(value as "yes" | "no")
                  }
                  required
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="kids-yes" />
                      <Label htmlFor="kids-yes">Yes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="kids-no" />
                      <Label htmlFor="kids-no">No</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Are you comfortable with pets onboard? *</Label>
                <RadioGroup
                  value={allowsPets}
                  onValueChange={(value) =>
                    setAllowsPets(value as "yes" | "no")
                  }
                  required
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="pets-yes" />
                      <Label htmlFor="pets-yes">Yes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="pets-no" />
                      <Label htmlFor="pets-no">No</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Are you LGBTQ+ friendly? *</Label>
                <RadioGroup
                  value={lgbtqFriendly}
                  onValueChange={(value) =>
                    setLgbtqFriendly(value as "yes" | "no")
                  }
                  required
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="lgbtq-yes" />
                      <Label htmlFor="lgbtq-yes">Yes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="lgbtq-no" />
                      <Label htmlFor="lgbtq-no">No</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Do you have visible tattoos? *</Label>
                <RadioGroup
                  value={hasVisibleTattoos}
                  onValueChange={(value) =>
                    setHasVisibleTattoos(value as "yes" | "no")
                  }
                  required
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="tattoos-yes" />
                      <Label htmlFor="tattoos-yes">Yes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="tattoos-no" />
                      <Label htmlFor="tattoos-no">No</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </div>

          {!isFormValid && (
            <p className="text-red-500 text-sm mt-4">
              Please fill in all required fields before proceeding
            </p>
          )}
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

export default PersonalInfoSection;
