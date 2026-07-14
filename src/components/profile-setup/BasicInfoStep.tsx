import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Check } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listUserFilesWithUrls, getFileByType } from "@/utils/fileUtils";

interface BasicInfoStepProps {
  firstName: string;
  setFirstName: (value: string) => void;
  lastName: string;
  setLastName: (value: string) => void;
  birth_country: string;
  setBirth_country: (value: string) => void;
  birth_city: string;
  setBirth_city: (value: string) => void;
  passport_id_number: string;
  setPassport_id_number: (value: string) => void;

  uploadedDocumentFront: File | null;
  uploadedDocumentFrontUrl?: string | null;
  setUploadedDocumentFront: (file: File | null) => void;

  countries: string[];
  setIsValid: (isValid: boolean) => void;
}
type ProofMeta = { url: string; name?: string } | null;

const BasicInfoStep = ({
  firstName,
  setFirstName,
  lastName,
  setLastName,
  birth_country,
  setBirth_country,
  birth_city,
  setBirth_city,
  passport_id_number,
  setPassport_id_number,
  uploadedDocumentFront,
  uploadedDocumentFrontUrl,
  setUploadedDocumentFront,
  countries,
  setIsValid,
}: BasicInfoStepProps) => {
  const [isValidForm, setIsValidForm] = useState(false);
  const { user } = useAuth();

  const [proofOfIdFront, setProofOfIdFront] = useState<ProofMeta>(
    uploadedDocumentFrontUrl ? { url: uploadedDocumentFrontUrl } : null
  );

  const [localPreviewFrontUrl, setLocalPreviewFrontUrl] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!user?.id) return;
      try {
        const files = await listUserFilesWithUrls(user.id);
        // Use proof_of_id for front
        const proofFront = getFileByType(files, "proof_of_id");
        const proofBack = getFileByType(files, "proof_of_id_back");

        if (!alive) return;

        if (proofFront?.url) {
          setProofOfIdFront({ url: proofFront.url, name: proofFront.name });
        }

      } catch { }
    })();
    return () => { alive = false; };
  }, [user?.id]);

  // Preview for Front
  useEffect(() => {
    if (uploadedDocumentFront && uploadedDocumentFront.type?.startsWith("image/")) {
      const url = URL.createObjectURL(uploadedDocumentFront);
      setLocalPreviewFrontUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setLocalPreviewFrontUrl(null);
  }, [uploadedDocumentFront]);




  useEffect(() => {
    // Check if all required fields are filled
    const hasFront = !!uploadedDocumentFront || !!uploadedDocumentFrontUrl || !!proofOfIdFront?.url;

    const isValid =
      firstName.trim() !== "" &&
      lastName.trim() !== "" &&
      birth_country !== "" &&
      birth_city.trim() !== "" &&
      passport_id_number.trim() !== "" &&
      hasFront;

    setIsValidForm(isValid);
    setIsValid(isValid);
  }, [
    firstName,
    lastName,
    birth_country,
    birth_city,
    passport_id_number,
    uploadedDocumentFront,
    uploadedDocumentFrontUrl,
    proofOfIdFront?.url,
    setIsValid,
  ]);

  const handleFileChangeFront = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedDocumentFront(e.target.files[0]);
    }
  };



  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold mb-6">Basic Information</h2>
      <p className="text-sm text-gray-500 mb-4">
        All fields in this section are required.
      </p>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="firstName" className="text-lg">
            First Name *
          </Label>
          <Input
            id="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Enter your first name (e.g., John)"
            required
            className="h-14 text-lg rounded-xl border-gray-300"
            aria-label="First name"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="lastName" className="text-lg">
            Last Name *
          </Label>
          <Input
            id="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Enter your last name (e.g., Smith)"
            required
            className="h-14 text-lg rounded-xl border-gray-300"
            aria-label="Last name"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="birth_country" className="text-lg">
            Country of Birth *
          </Label>
          <Select
            value={birth_country}
            onValueChange={setBirth_country}
            required
          >
            <SelectTrigger className="h-14 text-lg rounded-xl border-gray-300">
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

        <div className="space-y-3">
          <Label htmlFor="birth_city" className="text-lg">
            City of Birth *
          </Label>
          <Input
            id="birth_city"
            value={birth_city}
            onChange={(e) => setBirth_city(e.target.value)}
            placeholder="Enter your city of birth (e.g., New York)"
            required
            className="h-14 text-lg rounded-xl border-gray-300"
            aria-label="City of birth"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="passport_id_number" className="text-lg">
            Passport/ID Number *
          </Label>
          <Input
            id="passport_id_number"
            value={passport_id_number}
            onChange={(e) => setPassport_id_number(e.target.value)}
            placeholder="Enter your passport or ID number"
            required
            className="h-14 text-lg rounded-xl border-gray-300"
            aria-label="Passport/ID number"
          />
        </div>

        {/* Identity Document Front */}
        <div className="space-y-3">
          <Label htmlFor="documentFront" className="text-lg">
            Identity Document (Front) {proofOfIdFront?.url ? "(Already uploaded)" : "*"}
          </Label>

          <div className="flex items-center gap-4">
            <Input
              id="documentFront"
              type="file"
              onChange={handleFileChangeFront}
              accept=".pdf,.jpg,.jpeg,.png"
              required={!uploadedDocumentFront && !uploadedDocumentFrontUrl && !proofOfIdFront?.url}
              className="h-14 text-lg rounded-xl border-gray-300"
              aria-label="Upload identity document front"
            />

            {(uploadedDocumentFront || uploadedDocumentFrontUrl || proofOfIdFront?.url) && (
              <Check className="h-6 w-6 text-green-500" />
            )}

            <div className="ml-2">
              {localPreviewFrontUrl || proofOfIdFront?.url ? (
                <a
                  href={localPreviewFrontUrl ?? proofOfIdFront!.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline text-sm"
                >
                  {uploadedDocumentFront?.name || proofOfIdFront?.name || "View Front"}
                </a>
              ) : null}
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Upload the front side of your passport or ID
          </p>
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

export default BasicInfoStep;
