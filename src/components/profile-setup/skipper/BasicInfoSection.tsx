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
import { updateSkipperInfo } from "@/integrations/supabase/util/skipper";
import { uploadDocuments } from "@/integrations/supabase/util";
import { countries } from "@/data/countries";

interface SectionTemplateProps {
  onSave?: () => void;
  className?: string;
}

/*
City of birth [Text]
Country of birth [select]

Passport/ID number [Text]

Current:
street [Text]
city [Text]
country [Select]

phone number [Text]
whatsapp number [Text]

proof of ID [file]
*/

const BasicInfoSection = ({ onSave, className = "" }: SectionTemplateProps) => {
  const { user, updateUserDataSilently } = useAuth();

  // Form state - ADD YOUR FIELDS HERE
  const [countryOfBirth, setCountryOfBirth] = useState("");
  const [cityOfBirth, setCityOfBirth] = useState("");
  const [passportIdNumber, setPassportIdNumber] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");

  // File uploads
  const [proofOfIdFile, setProofOfIdFile] = useState<File | null>(null);
  const [proofOfIdBackFile, setProofOfIdBackFile] = useState<File | null>(null);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadFileUrl, setUploadFileUrl] = useState<string | null>(null);
  const [uploadFileBackUrl, setUploadFileBackUrl] = useState<string | null>(null);

  // Load existing data on component mount
  useEffect(() => {
    if (!user?.id) return;

    const loadUserData = async () => {
      setIsLoading(true);
      try {
        if (user) {
          // SET YOUR FIELDS FROM DATABASE HERE
          setCountryOfBirth(user.country_of_birth || "");
          setCityOfBirth(user.city_of_birth || "");

          setPassportIdNumber(user.passport_id_number || "");

          setStreet(user.street_address || "");
          setCity(user.city || "");
          setCountry(user.country_of_residence || "");

          setPhoneNumber(user.phone_number || "");
          setWhatsappNumber(user.whatsapp_number || "");
        }
      } catch (error) {
        console.error("Error loading section data:", error);
        toast.error("Failed to load section information");
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [user?.id]);

  // Load existing files
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!user?.id) return;
      try {
        const files: UserFile[] = user.documents;
        const uploadFileData = getFileByType(files, "proof_of_id"); // CHANGE FILE TYPE
        const uploadFileBackData = getFileByType(files, "proof_of_id_back");

        if (!alive) return;
        setUploadFileUrl(uploadFileData?.url ?? null);
        setUploadFileBackUrl(uploadFileBackData?.url ?? null);
      } catch {
        if (!alive) return;
        setUploadFileUrl(null);
        setUploadFileBackUrl(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    setIsSaving(true);
    try {
      // Prepare the data for saving to skipper_info
      console.log(proofOfIdFile)

      const sectionData = {
        id: user.id,
        country_of_birth: countryOfBirth,
        city_of_birth: cityOfBirth,
        passport_id_number: passportIdNumber,
        street_address: street,
        city: city,
        country_of_residence: country,
        phone_number: phoneNumber,
        whatsapp_number: whatsappNumber,
      };

      // Update skipper info directly without triggering loading state
      const result = await updateSkipperInfo(sectionData);
      if (!result.success) {
        throw new Error("Failed to update skipper information");
      }

      // Handle document upload separately if needed
      if (proofOfIdFile) {
        await uploadDocuments([{
          file: proofOfIdFile,
          type: "proof_of_id",
        }], user.id);
      }

      if (proofOfIdBackFile) {
        await uploadDocuments([{
          file: proofOfIdBackFile,
          type: "proof_of_id_back",
        }], user.id);
      }

      // Update local user state to reflect changes immediately
      updateUserDataSilently({
        country_of_birth: countryOfBirth,
        city_of_birth: cityOfBirth,
        passport_id_number: passportIdNumber,
        street_address: street,
        city: city,
        country_of_residence: country,
        phone_number: phoneNumber,
        whatsapp_number: whatsappNumber,
      });

      toast.success("Basic information updated successfully!");
      onSave?.();
    } catch (error) {
      console.error("Error saving section:", error);
      toast.error("Failed to save basic information");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProofOfIdFile(e.target.files[0]);
    }
  };

  const handleFileChangeBack = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProofOfIdBackFile(e.target.files[0]);
    }
  };

  // Form validation
  const isFormValid =
    cityOfBirth.trim() !== "" &&
    countryOfBirth.trim() !== "" &&
    passportIdNumber.trim() !== "" &&
    street.trim() !== "" &&
    city.trim() !== "" &&
    country.trim() !== "" &&
    phoneNumber.trim() !== "" &&
    (proofOfIdFile !== null || uploadFileUrl !== null) &&
    (proofOfIdBackFile !== null || uploadFileBackUrl !== null);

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
            Basic Information
          </h3>
          {/* Main Section */}
          <div className="space-y-6">
            {/* Birth Information */}
            <div className="space-y-3">
              <Label htmlFor="cityOfBirth" className="text-lg">
                City of Birth *
              </Label>
              <Input
                id="cityOfBirth"
                value={cityOfBirth}
                onChange={(e) => setCityOfBirth(e.target.value)}
                placeholder="Enter your city of birth..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
                required
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="countryOfBirth" className="text-lg">
                Country of Birth *
              </Label>
              <Select
                value={countryOfBirth}
                onValueChange={setCountryOfBirth}
                required
              >
                <SelectTrigger className="h-14 text-base rounded-xl border-gray-300 text-black">
                  <SelectValue placeholder="Select your country of birth" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Passport/ID */}
            <div className="space-y-3">
              <Label htmlFor="passportIdNumber" className="text-lg">
                Passport/ID Number *
              </Label>
              <Input
                id="passportIdNumber"
                value={passportIdNumber}
                onChange={(e) => setPassportIdNumber(e.target.value)}
                placeholder="Enter your passport or ID number..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
                required
              />
            </div>
            {/* Proof of ID File Upload */}
            <div className="space-y-3">
              <Label htmlFor="proofOfId" className="text-lg">
                Proof of ID (Front) * {uploadFileUrl ? "(Already uploaded)" : ""}
              </Label>
              <div className="flex items-center gap-4">
                <Input
                  id="proofOfId"
                  type="file"
                  onChange={handleFileChange}
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="h-14 text-base rounded-xl border-gray-300"
                />
                {(proofOfIdFile || uploadFileUrl) && (
                  <Check className="h-6 w-6 text-green-500" />
                )}
              </div>
              {uploadFileUrl && (
                <a
                  href={uploadFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline text-sm"
                >
                  View uploaded document (Front)
                </a>
              )}
            </div>

            {/* Proof of ID Back File Upload */}
            <div className="space-y-3">
              <Label htmlFor="proofOfIdBack" className="text-lg">
                Proof of ID (Back) * {uploadFileBackUrl ? "(Already uploaded)" : ""}
              </Label>
              <div className="flex items-center gap-4">
                <Input
                  id="proofOfIdBack"
                  type="file"
                  onChange={handleFileChangeBack}
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="h-14 text-base rounded-xl border-gray-300"
                />
                {(proofOfIdBackFile || uploadFileBackUrl) && (
                  <Check className="h-6 w-6 text-green-500" />
                )}
              </div>
              {uploadFileBackUrl && (
                <a
                  href={uploadFileBackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline text-sm"
                >
                  View uploaded document (Back)
                </a>
              )}
            </div>
          </div>

          {/* Current Address Section */}
          <div className="space-y-6">
            <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
              Current Address
            </h3>

            <div className="space-y-3">
              <Label htmlFor="street" className="text-lg">
                Street Address *
              </Label>
              <Input
                id="street"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Enter your street address..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
                required
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="city" className="text-lg">
                City *
              </Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter your city..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
                required
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="country" className="text-lg">
                Country of Residence *
              </Label>
              <Select value={country} onValueChange={setCountry} required>
                <SelectTrigger className="h-14 text-base rounded-xl border-gray-300 text-black">
                  <SelectValue placeholder="Select your country of residence" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
              Contact Information
            </h3>

            <div className="space-y-3">
              <Label htmlFor="phoneNumber" className="text-lg">
                Phone Number *
              </Label>
              <Input
                id="phoneNumber"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Enter your phone number..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
                required
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="whatsappNumber" className="text-lg">
                WhatsApp Number (Optional)
              </Label>
              <Input
                id="whatsappNumber"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="Enter your WhatsApp number..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Fixed button outside scrollable area */}
      <div className="absolute bottom-4 right-4 z-10">
        <Button
          onClick={handleSave}
          disabled={isSaving} // !isFormValid ||
          className="gap-2"
        >
          <Save size={16} />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};

export default BasicInfoSection;
