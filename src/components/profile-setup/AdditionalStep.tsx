
import { useState, useRef } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FileText, Upload } from "lucide-react";
import { profileLabels } from "./constants";
import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { listUserFilesWithUrls, getFileByType, type UserFile } from "@/utils/fileUtils";


interface AdditionalStepProps {
  logbookFile: File | null;
  setLogbookFile: (file: File | null) => void;
  testimonials: string;
  setTestimonials: (text: string) => void;
  testimonialFile: File | null;
  setTestimonialFile: (file: File | null) => void;
  bio: string;
  setBio: (text: string) => void;
}

const AdditionalStep = ({
  logbookFile,
  setLogbookFile,
  testimonials,
  setTestimonials,
  testimonialFile,
  setTestimonialFile,
  bio,
  setBio,
}: AdditionalStepProps) => {
  const logbookInputRef = useRef<HTMLInputElement>(null);
  const testimonialInputRef = useRef<HTMLInputElement>(null);

  const [logbookFileName, setLogbookFileName] = useState<string | null>(null);
  const [testimonialFileName, setTestimonialFileName] = useState<string | null>(null);
  const { user } = useAuth();
  const [logbookUrl, setLogbookUrl] = useState<string | null>(null);
  const [testimonialUrl, setTestimonialUrl] = useState<string | null>(null);
  const [filesLoading, setFilesLoading] = useState(true);


  const handleLogbookFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setLogbookFile(file);
      setLogbookFileName(file.name);
    }
  };

  const handleTestimonialFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setTestimonialFile(file);
      setTestimonialFileName(file.name);
    }
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!user?.id) {
        setFilesLoading(false);
        return;
      }
      try {
        const files: UserFile[] = await listUserFilesWithUrls(user.id);

        const logbook =
          getFileByType(files, "logbook") ??
          files.find(f => f.name.toLowerCase().startsWith("logbook"));

        const testimonial =
          getFileByType(files, "testimonial") ??
          files.find(f => f.name.toLowerCase().startsWith("testimonial"));

        if (!alive) return;
        setLogbookUrl(logbook?.url ?? null);
        setTestimonialUrl(testimonial?.url ?? null);
      } catch {
        if (!alive) return;
        setLogbookUrl(null);
        setTestimonialUrl(null);
      } finally {
        if (alive) setFilesLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [user?.id]);


  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold mb-6">Additional Information</h2>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label className="text-lg">{profileLabels.logbook}</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50">
            <div className="flex flex-col items-center justify-center space-y-4">
              <FileText className="h-12 w-12 text-gray-400" />

              {logbookFileName ? (
                <div className="text-center">
                  <p className="font-medium text-green-600">{logbookFileName}</p>
                  <p className="text-sm text-gray-500 mt-1">File uploaded successfully</p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="font-medium">Drag and drop your logbook file here</p>
                  <p className="text-sm text-gray-500 mt-1">or click to browse</p>
                </div>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={() => logbookInputRef.current?.click()}
                className="mt-4"
              >
                <Upload className="mr-2 h-4 w-4" />
                {logbookFile ? "Change File" : "Upload Logbook"}
              </Button>

              <input
                ref={logbookInputRef}
                type="file"
                accept=".pdf,image/*"
                className="hidden"
                onChange={handleLogbookFileSelect}
              />

              <p className="text-sm text-muted-foreground mt-4">
                Upload your logbook as a PDF, scan, or simple photo of a physical book. We'll translate it to digital format.
              </p>
            </div>
            {filesLoading ? (
              <p className="text-xs text-muted-foreground mt-2">Checking for an existing logbook…</p>
            ) : !logbookFile && logbookUrl ? (
              <a
                href={logbookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 underline mt-2"
              >
                View logbook on file
              </a>
            ) : null}

          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-gray-200">
          <Label htmlFor="testimonials" className="text-lg">{profileLabels.testimonials}</Label>
          <Textarea
            id="testimonials"
            value={testimonials}
            onChange={(e) => setTestimonials(e.target.value)}
            placeholder="Add references or testimonials from past clients or employers"
            rows={3}
            className="rounded-xl text-lg p-4 border-gray-300 mb-3"
          />

          <div className="flex flex-col sm:flex-row items-start gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => testimonialInputRef.current?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              {testimonialFile ? "Change File" : "Upload Testimonial Document"}
            </Button>

            {testimonialFileName && (
              <span className="text-sm text-green-600">{testimonialFileName}</span>
            )}
            {filesLoading ? (
              <p className="text-xs text-muted-foreground">Checking for an existing testimonial…</p>
            ) : !testimonialFile && testimonialUrl ? (
              <a
                href={testimonialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 underline"
              >
                View testimonial on file
              </a>
            ) : null}


            <input
              ref={testimonialInputRef}
              type="file"
              accept=".pdf,.doc,.docx,image/*"
              className="hidden"
              onChange={handleTestimonialFileSelect}
            />
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-gray-200">
          <Label htmlFor="bio" className="text-lg">{profileLabels.bio}</Label>
          <Textarea
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write a brief introduction about yourself, your experience, and what makes you unique as a crew member"
            rows={4}
            className="rounded-xl text-lg p-4 border-gray-300"
          />
        </div>
      </div>
    </div>
  );
};

export default AdditionalStep;
