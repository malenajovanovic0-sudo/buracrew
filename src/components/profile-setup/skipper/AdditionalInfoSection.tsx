import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  getFileByType,
  type UserFile,
} from "@/utils/fileUtils";
import { toast } from "sonner";
import { updateSkipperInfo } from "@/integrations/supabase/util/skipper";
import { uploadDocuments } from "@/integrations/supabase/util";

interface AdditionalInfoSectionProps {
  onSave?: () => void;
  className?: string;
}

const AdditionalInfoSection = ({
  onSave,
  className = "",
}: AdditionalInfoSectionProps) => {
  const { user, updateUserDataSilently } = useAuth();

  // Additional Info Form state
  const [professionalBio, setProfessionalBio] = useState("");
  const [references, setReferences] = useState("");

  // File uploads
  const [testimonialFile, setTestimonialFile] = useState<File | null>(null);
  const [logbookFile, setLogbookFile] = useState<File | null>(null);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testimonialFileUrl, setTestimonialFileUrl] = useState<string | null>(
    null
  );
  const [logbookFileUrl, setLogbookFileUrl] = useState<string | null>(null);

  // Load existing data on component mount
  useEffect(() => {
    if (!user?.id) return;

    const loadUserData = async () => {
      setIsLoading(true);
      try {
        if (user) {
          setProfessionalBio(user.professional_bio || "");
          setReferences(user.references || "");
        }
      } catch (error) {
        console.error("Error loading additional info:", error);
        toast.error("Failed to load additional information");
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
        const testimonialFileData = getFileByType(files, "testimonial");
        const logbookFileData = getFileByType(files, "logbook");

        if (!alive) return;
        setTestimonialFileUrl(testimonialFileData?.url ?? null);
        setLogbookFileUrl(logbookFileData?.url ?? null);
      } catch {
        if (!alive) return;
        setTestimonialFileUrl(null);
        setLogbookFileUrl(null);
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
      const additionalInfoData = {
        id: user.id,
        professional_bio: professionalBio,
        references: references,
      };

      // Update skipper info directly without triggering loading state
      const result = await updateSkipperInfo(additionalInfoData);
      if (!result.success) {
        throw new Error("Failed to update additional information");
      }

      // Handle document uploads separately if needed
      const documents = [];
      if (testimonialFile) {
        documents.push({
          file: testimonialFile,
          type: "testimonial",
        });
      }
      if (logbookFile) {
        documents.push({
          file: logbookFile,
          type: "logbook",
        });
      }
      
      if (documents.length > 0) {
        await uploadDocuments(documents, user.id);
      }

      // Update local user state to reflect changes immediately
      updateUserDataSilently({
        professional_bio: professionalBio,
        references: references,
      });

      toast.success("Additional information updated successfully!");
      onSave?.();
    } catch (error) {
      console.error("Error saving additional info:", error);
      toast.error("Failed to save additional information");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestimonialFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
      setTestimonialFile(e.target.files[0]);
    }
  };

  const handleLogbookFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogbookFile(e.target.files[0]);
    }
  };

  const isFormValid =
    professionalBio.trim() !== "";

  if (isLoading) {
    return (
      <div className={cn("space-y-8", className)}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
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
            Additional Information
          </h3>
          <div className="space-y-6">
            {/* Professional Information Section */}
            <div className="space-y-6">

              <div className="space-y-3">
                {/* logbook file upload */}
                <Label htmlFor="logbookFile" className="text-lg">
                  Logbook File (Optional){" "}
                  {logbookFileUrl ? "(Already uploaded)" : ""}
                </Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="logbookFile"
                    type="file"
                    onChange={handleLogbookFileChange}
                    accept=".jpg,.jpeg,.png,.pdf"
                    className="h-14 text-base rounded-xl border-gray-300"
                  />
                  {(logbookFile || logbookFileUrl) && (
                    <Check className="h-6 w-6 text-green-500" />
                  )}
                </div>
                {logbookFileUrl && (
                  <a
                    href={logbookFileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline text-sm"
                  >
                    {logbookFile?.name || "View logbook document"}
                  </a>
                )}
                <p className="text-sm text-gray-500">
              Upload your sailing logbook or experience records to showcase your
              sailing history and qualifications.
                </p>

                <Label htmlFor="professionalBio" className="text-lg">
                  Professional Bio *
                </Label>
                <Textarea
                  id="professionalBio"
                  value={professionalBio}
              onChange={(e) => setProfessionalBio(e.target.value)}
              placeholder="Write a brief professional bio highlighting your experience, skills, and what makes you a great skipper..."
              className="min-h-32 text-base rounded-xl border-gray-300 text-black"
              required
            />
            <p className="text-sm text-gray-500">
              This will be displayed on your profile to help clients understand
              your background and expertise.
            </p>
          </div>
        </div>

        {/* References & Testimonials Section */}
        <div className="space-y-6">
          <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
            References & Testimonials
          </h3>

          <div className="space-y-3">
            <Label htmlFor="references" className="text-lg">
              References (Optional)
            </Label>
            <Textarea
              id="references"
              value={references}
              onChange={(e) => setReferences(e.target.value)}
              placeholder="Provide contact information for professional references..."
              className="min-h-24 text-base rounded-xl border-gray-300 text-black"
            />
            <p className="text-sm text-gray-500">
              Include name, company, position, and contact information for each
              reference.
            </p>
          </div>

          <div className="space-y-3">
            <Label htmlFor="testimonialFile" className="text-lg">
              Testimonial Document (Optional){" "}
              {testimonialFileUrl ? "(Already uploaded)" : ""}
            </Label>
            <div className="flex items-center gap-4">
              <Input
                id="testimonialFile"
                type="file"
                onChange={handleTestimonialFileChange}
                accept=".jpg,.jpeg,.png,.pdf"
                className="h-14 text-base rounded-xl border-gray-300"
              />
              {(testimonialFile || testimonialFileUrl) && (
                <Check className="h-6 w-6 text-green-500" />
              )}
            </div>
            {testimonialFileUrl && (
              <a
                href={testimonialFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline text-sm"
              >
                {testimonialFile?.name || "View testimonial document"}
              </a>
            )}
            <p className="text-sm text-gray-500">
              Upload letters of recommendation, testimonials, or certificates of
              appreciation from previous clients or employers.
            </p>
          </div>
        </div>

        {/* Profile Enhancement Tips */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">
            💡 Profile Enhancement Tips
          </h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>
              • Write a compelling bio that showcases your unique skills and
              experience
            </li>
            <li>
              • Include specific examples of successful trips or challenging
              situations you've handled
            </li>
            <li>
              • Mention any specializations (luxury yachts, racing, teaching,
              etc.)
            </li>
            <li>• Upload testimonials from satisfied clients to build trust</li>
            <li>• Keep your information current and detailed</li>
          </ul>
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

export default AdditionalInfoSection;
