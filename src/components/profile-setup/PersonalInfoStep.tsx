import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Check, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRef, useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { listUserFilesWithUrls, getFileByType } from "@/utils/fileUtils";
import { getUploadedFiles } from "@/integrations/supabase/util/skipper";


interface PersonalInfoStepProps {
  spokenLanguages: string[];
  setSpokenLanguages: (languages: string[]) => void;
  bookingPartners: string[];
  setBookingPartners: (partners: string[]) => void;
  educationLevel: string;
  setEducationLevel: (level: string) => void;
  certifications: string;
  setCertifications: (certs: string) => void;
  isSmoker: "yes" | "no";
  setIsSmoker: (isSmoker: "yes" | "no") => void;
  allowsKids: "yes" | "no";
  setAllowsKids: (allowsKids: "yes" | "no") => void;
  allowsPets: "yes" | "no";
  setAllowsPets: (allowsPets: "yes" | "no") => void;
  lgbtqFriendly: "yes" | "no";
  setLgbtqFriendly: (lgbtqFriendly: "yes" | "no") => void;
  hasVisibleTattoos: "yes" | "no";
  setHasVisibleTattoos: (hasVisibleTattoos: "yes" | "no") => void;
  languages: string[];
  educationLevels: string[];
  profilePhoto: File | null | string;
  profilePhotoUrl?: string | null;
  setProfilePhoto: (photo: File | null) => void;
  setIsValid: (isValid: boolean) => void;
}

const PersonalInfoStep = ({
  spokenLanguages,
  setSpokenLanguages,
  bookingPartners,
  setBookingPartners,
  educationLevel,
  setEducationLevel,
  certifications,
  setCertifications,
  isSmoker,
  setIsSmoker,
  allowsKids,
  setAllowsKids,
  allowsPets,
  setAllowsPets,
  lgbtqFriendly,
  setLgbtqFriendly,
  hasVisibleTattoos,
  setHasVisibleTattoos,
  languages,
  educationLevels,
  profilePhoto,
  profilePhotoUrl,
  setProfilePhoto,
  setIsValid,
}: PersonalInfoStepProps) => {
  const { user } = useAuth();
  const [isValidForm, setIsValidForm] = useState(false);
  const [photoHref, setPhotoHref] = useState<string | null>(null);
  const [bookingPartnerInput, setBookingPartnerInput] = useState("");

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

  useEffect(() => {
    let revokeUrl: string | null = null;

    if (profilePhoto instanceof File) {
      const blob = URL.createObjectURL(profilePhoto);
      setPhotoHref(blob);
      revokeUrl = blob;
    } else if (profilePhotoUrl) {
      setPhotoHref(profilePhotoUrl);
    } else {
      setPhotoHref(null);
    }

    return () => {
      if (revokeUrl) URL.revokeObjectURL(revokeUrl);
    };
  }, [profilePhoto, profilePhotoUrl]);

  useEffect(() => {
    let alive = true;

    (async () => {
      if (!user?.id) return;
      if (photoHref) return;

      try {
        const files = await listUserFilesWithUrls(user.id);
        const pic = getFileByType(files, "profile_photo");
        if (!alive) return;
        setExistingProfilePhoto(!!pic);
        if (pic?.url) setPhotoHref(pic.url);
      } catch {

      }
    })();

    return () => { alive = false; };
  }, [user?.id, photoHref]);


  // Check if user has already uploaded a profile photo
  const [existingProfilePhoto, setExistingProfilePhoto] = useState<boolean>(false);

  useEffect(() => {
    const checkExistingFiles = async () => {
      if (user?.id) {
        const files = await getUploadedFiles(user.id);
        const hasProfilePhoto = files.some(file => file.name.startsWith('profile_photo.'));
        setExistingProfilePhoto(hasProfilePhoto);
      }
    };

    checkExistingFiles();
  }, [user?.id]);

  useEffect(() => {
    const isValid =
      spokenLanguages.length > 0 &&
      educationLevel !== "" &&
      isSmoker !== undefined &&
      allowsKids !== undefined &&
      allowsPets !== undefined &&
      lgbtqFriendly !== undefined &&
      hasVisibleTattoos !== undefined &&
      (profilePhoto instanceof File || !!photoHref || existingProfilePhoto);

    setIsValidForm(isValid);
    setIsValid(isValid);
  }, [
    spokenLanguages,
    educationLevel,
    isSmoker,
    allowsKids,
    allowsPets,
    lgbtqFriendly,
    hasVisibleTattoos,
    profilePhoto,
    photoHref,
    existingProfilePhoto,
    setIsValid,
  ]);


  const handleLanguageChange = (value: string, checked: boolean) => {
    if (checked) {
      setSpokenLanguages([...spokenLanguages, value]);
    } else {
      setSpokenLanguages(spokenLanguages.filter((lang) => lang !== value));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setProfilePhoto(file);
  };




  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold mb-6">Personal Information</h2>
      <p className="text-sm text-gray-500 mb-4">
        Fields marked with * are required. Other fields are optional.
      </p>

      <div className="space-y-6">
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
            <SelectTrigger className="h-14 text-lg rounded-xl border-gray-300">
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
          <Label htmlFor="certifications" className="text-lg">
            Other Certifications (Optional)
          </Label>
          <Textarea
            id="certifications"
            value={certifications}
            onChange={(e) => setCertifications(e.target.value)}
            placeholder="List any other relevant certifications you have"
            className="h-32 text-lg rounded-xl border-gray-300"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="bookingPartners" className="text-lg">
            Booking Partners (Optional)
          </Label>
          <p className="text-sm text-gray-500">
            Anyone you must be booked alongside. Format: <span className="font-medium">Fullname - BURA_ID</span>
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
              className="h-14 text-lg rounded-xl border-gray-300"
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
        </div>

        <div className="space-y-3">
          <Label htmlFor="profilePhoto" className="text-lg">
            Profile Photo *
          </Label>
          <div className="flex items-center space-x-4">
            <Input
              id="profilePhoto"
              type="file"
              onChange={handleFileSelect}
              accept=".jpg,.jpeg,.png,.pdf"
              required={profilePhoto === null && !photoHref}
              className="h-14 text-lg rounded-xl border-gray-300"
              aria-label="Upload profile photo"
            />
            {(profilePhoto || photoHref) && <Check className="h-6 w-6 text-green-500" />}

            {photoHref && (
              <a
                href={photoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline text-xs"
              >
                {profilePhoto instanceof File ? profilePhoto.name : "View profile photo"}
              </a>
            )}

          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-lg">Preferences *</Label>
          <div className="space-y-4">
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
                onValueChange={(value) => setAllowsKids(value as "yes" | "no")}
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
                onValueChange={(value) => setAllowsPets(value as "yes" | "no")}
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

            <div className="space-y-2">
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
      </div>

      {!isValidForm && (
        <p className="text-red-500 text-sm mt-4">
          Please fill in all required fields before proceeding
        </p>
      )}
    </div>
  );
};

export default PersonalInfoStep;
