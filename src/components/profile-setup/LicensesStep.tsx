import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState, useEffect } from "react";
import { getUploadedFiles } from "@/integrations/supabase/util/skipper";
import { useAuth } from "@/contexts/AuthContext";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Upload } from "lucide-react";
import { listUserFilesWithUrls, getFileByType, type UserFile } from "@/utils/fileUtils";


interface LicensesStepProps {
  selectedLicense: string;
  setSelectedLicense: (license: string) => void;
  uploadedLicense: File | null;
  setUploadedLicense: (file: File | null) => void;
  selectedExperience: string[];
  setSelectedExperience: (experience: string[]) => void;
  skipperLicenses: string[];
  vesselExperience: string[];
  hasTeachingExperience: "yes" | "no";
  setHasTeachingExperience: (value: "yes" | "no") => void;
  otherCertificates: string[];
  setOtherCertificates: (certificates: string[]) => void;
  otherCertificateText: string;
  setOtherCertificateText: (text: string) => void;
  setIsValid: (isValid: boolean) => void;
}

const LicensesStep = ({
  selectedLicense,
  setSelectedLicense,
  uploadedLicense,
  setUploadedLicense,
  selectedExperience,
  setSelectedExperience,
  skipperLicenses,
  vesselExperience,
  hasTeachingExperience,
  setHasTeachingExperience,
  otherCertificates,
  setOtherCertificates,
  otherCertificateText,
  setOtherCertificateText,
  setIsValid,
}: LicensesStepProps) => {
  const [isValidForm, setIsValidForm] = useState(false);
  const { user } = useAuth();
  const [existingLicenseFile, setExistingLicenseFile] =
    useState<boolean>(false);
  const [showLicenseAlert, setShowLicenseAlert] = useState(false);
  const [licenseUrl, setLicenseUrl] = useState<string | null>(null);
  const [licenseLoading, setLicenseLoading] = useState(true);


  // Check if user has already uploaded a license file
  useEffect(() => {
    const checkExistingFiles = async () => {
      if (user?.id) {
        const files = await getUploadedFiles(user.id);
        const hasLicenseFile = files.some((file) =>
          file.name.startsWith("license.")
        );
        setExistingLicenseFile(hasLicenseFile);
      }
    };

    checkExistingFiles();
  }, [user?.id]);

  useEffect(() => {
    // Check if all required fields are filled
    // If "N/A" is selected for license, upload is not required
    const isLicenseUploadRequired = selectedLicense !== "N/A" && selectedLicense !== "";
    const isValid =
      selectedLicense !== "" &&
      (!isLicenseUploadRequired ||
        uploadedLicense !== null ||
        existingLicenseFile ||
        !!licenseUrl) &&
      selectedExperience.length > 0 &&
      hasTeachingExperience !== undefined;


    setIsValidForm(isValid);
    setIsValid(isValid);

    // Show alert if license is not uploaded (only when required)
    if (isLicenseUploadRequired && !uploadedLicense && !existingLicenseFile && !licenseUrl) {
      setShowLicenseAlert(true);
    } else {
      setShowLicenseAlert(false);
    }

  }, [
    selectedLicense,
    uploadedLicense,
    selectedExperience,
    hasTeachingExperience,
    existingLicenseFile,
    setIsValid,
  ]);
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!user?.id) {
        setLicenseLoading(false);
        return;
      }
      try {
        const files: UserFile[] = await listUserFilesWithUrls(user.id);
        const licenseFile =
          getFileByType(files, "license") ??
          files.find(f => /licen[cs]e/i.test(f.name)); // fallback match

        if (!alive) return;
        setLicenseUrl(licenseFile?.url ?? null);
      } catch {
        if (!alive) return;
        setLicenseUrl(null);
      } finally {
        if (alive) setLicenseLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [user?.id]);


  const handleExperienceChange = (value: string, checked: boolean) => {
    if (checked) {
      setSelectedExperience([...selectedExperience, value]);
    } else {
      setSelectedExperience(selectedExperience.filter((exp) => exp !== value));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Check file type
      if (!file.type.match(/^(image\/|application\/pdf)/)) {
        alert("Please upload an image or PDF file");
        return;
      }
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size should be less than 5MB");
        return;
      }
      setUploadedLicense(file);
      setShowLicenseAlert(false);
    }
  };

  const handleCertificateChange = (certificate: string, checked: boolean) => {
    if (checked) {
      setOtherCertificates([...otherCertificates, certificate]);
    } else {
      setOtherCertificates(
        otherCertificates.filter((cert) => cert !== certificate)
      );
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold mb-6">Licenses</h2>
      <p className="text-sm text-gray-500 mb-4">
        Fields marked with * are required. Other fields are optional.
      </p>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="skipperLicense" className="text-lg">
            Skipper License *
          </Label>
          <Select
            value={selectedLicense}
            onValueChange={setSelectedLicense}
            required
          >
            <SelectTrigger
              id="skipperLicense"
              className="h-14 text-base rounded-xl border-gray-300"
            >
              <SelectValue placeholder="Select license type" />
            </SelectTrigger>
            <SelectContent position="popper" className="z-50">
              {skipperLicenses.map((license) => (
                <SelectItem
                  key={license}
                  value={license}
                  className="text-base cursor-pointer"
                >
                  {license}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <Label
            htmlFor="licenseUpload"
            className="text-lg flex items-center gap-2"
          >
            <span>Upload License Document {selectedLicense !== "N/A" ? "*" : "(Optional)"}</span>
            {existingLicenseFile && (
              <span className="text-sm text-green-600">(Already uploaded)</span>
            )}
          </Label>
          {showLicenseAlert && (
            <Alert variant="destructive" className="mt-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please upload your license document to continue. This is
                required for verification.
              </AlertDescription>
            </Alert>
          )}
          <div className="relative">
            <Input
              id="licenseUpload"
              type="file"
              onChange={handleFileChange}
              className="h-14 text-lg rounded-xl border-gray-300 cursor-pointer"
              accept="image/*,.pdf"
              required={selectedLicense !== "N/A" && !existingLicenseFile && !licenseUrl}
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <Upload className="h-5 w-5 text-gray-400" />
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Accepted formats: JPG, PNG, PDF (max 5MB)
          </p>
          {uploadedLicense && (
            <p className="text-sm text-green-600">
              Uploaded: {uploadedLicense.name}
            </p>
          )}
          {licenseLoading ? (
            <p className="text-xs text-muted-foreground">Checking for existing license…</p>
          ) : licenseUrl ? (
            <a
              href={licenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 underline"
            >
              View license on file
            </a>
          ) : null}

        </div>

        <div className="space-y-3">
          <Label className="text-lg">Vessel Experience *</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vesselExperience.map((exp) => (
              <div key={exp} className="flex items-center space-x-3">
                <Checkbox
                  id={`exp-${exp}`}
                  checked={selectedExperience.includes(exp)}
                  onCheckedChange={(checked) =>
                    handleExperienceChange(exp, checked as boolean)
                  }
                />
                <Label htmlFor={`exp-${exp}`} className="cursor-pointer">
                  {exp}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-lg">
            Do you have any teaching/instructor experience? *
          </Label>
          <RadioGroup
            value={hasTeachingExperience}
            onValueChange={(value) =>
              setHasTeachingExperience(value as "yes" | "no")
            }
            className="flex gap-6"
            required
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

        <div className="space-y-3">
          <Label className="text-lg">
            Other relevant certificates (Optional)
          </Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <Checkbox
                id="cert-stcw"
                checked={otherCertificates.includes("STCW Basic Safety")}
                onCheckedChange={(checked) =>
                  handleCertificateChange(
                    "STCW Basic Safety",
                    checked as boolean
                  )
                }
              />
              <Label htmlFor="cert-stcw" className="cursor-pointer">
                STCW Basic Safety
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="cert-gmdss"
                checked={otherCertificates.includes("GMDSS/VHF Radio")}
                onCheckedChange={(checked) =>
                  handleCertificateChange("GMDSS/VHF Radio", checked as boolean)
                }
              />
              <Label htmlFor="cert-gmdss" className="cursor-pointer">
                GMDSS/VHF Radio
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="cert-firstaid"
                checked={otherCertificates.includes("First Aid")}
                onCheckedChange={(checked) =>
                  handleCertificateChange("First Aid", checked as boolean)
                }
              />
              <Label htmlFor="cert-firstaid" className="cursor-pointer">
                First Aid
              </Label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="cert-instructor"
                checked={otherCertificates.includes(
                  "Sailing Instructor License"
                )}
                onCheckedChange={(checked) =>
                  handleCertificateChange(
                    "Sailing Instructor License",
                    checked as boolean
                  )
                }
              />
              <Label htmlFor="cert-instructor" className="cursor-pointer">
                Sailing Instructor License
              </Label>
            </div>
          </div>

          <div className="mt-3">
            <Label htmlFor="other-cert" className="text-lg">
              Other (Optional)
            </Label>
            <Input
              id="other-cert"
              value={otherCertificateText}
              onChange={(e) => setOtherCertificateText(e.target.value)}
              placeholder="Enter other certificates"
              className="h-14 text-lg rounded-xl border-gray-300 mt-2"
            />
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

export default LicensesStep;
