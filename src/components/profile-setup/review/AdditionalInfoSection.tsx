
import { profileLabels } from "../constants";

interface AdditionalInfoSectionProps {
  logbookFile: File | null;
  testimonials: string;
  testimonialFile: File | null;
  bio: string;
  existingFiles?: string[];
}

const AdditionalInfoSection = ({
  logbookFile,
  testimonials,
  testimonialFile,
  bio,
  existingFiles = []
}: AdditionalInfoSectionProps) => {
  return (
    <div className="rounded-xl border-2 border-gray-200 bg-card shadow-sm overflow-hidden mb-6">
      <div className="p-5 border-b-2 border-gray-200 bg-gray-50">
        <h3 className="text-xl font-semibold text-black">Additional Information</h3>
      </div>
      <div className="p-5 space-y-4">
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.logbook}</p>
          <p className="text-xl text-gray-700">
            {logbookFile 
              ? "Uploaded" 
              : existingFiles.includes('logbook')
                ? "Already uploaded"
                : "Not uploaded"}
          </p>
        </div>
        
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.testimonials}</p>
          {testimonials ? (
            <p className="text-xl text-gray-700">{testimonials}</p>
          ) : (
            <p className="text-xl text-gray-700">Not specified</p>
          )}
          <p className="text-base text-gray-700">
            Document: {testimonialFile 
              ? "Uploaded" 
              : existingFiles.includes('testimonial_file')
                ? "Already uploaded"
                : "Not uploaded"}
          </p>
        </div>
        
        <div className="space-y-3">
          <p className="text-lg text-black">{profileLabels.bio}</p>
          {bio ? (
            <p className="text-xl text-gray-700">{bio}</p>
          ) : (
            <p className="text-xl text-gray-700">Not specified</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdditionalInfoSection;
