import { FileText, MessageSquare, ExternalLink } from "lucide-react";
import { User } from "@/types";
import { Button } from "@/components/ui/button";

interface AdditionalInfoSectionProps {
  user: User;
}

const AdditionalInfoSection = ({ user }: AdditionalInfoSectionProps) => {
  return (
    <div className="space-y-3">
      <h3 className="text-md font-medium">Additional Information</h3>

      {/* Bio Section */}
      <div className="flex items-start space-x-3">
        <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
        <div className="space-y-1 w-full">
          <p className="text-sm font-medium leading-none">Bio</p>
          {user.professional_bio ? (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap bg-gray-50 p-3 rounded-md border mt-1">
              {user.professional_bio}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              No bio information provided
            </p>
          )}
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="flex items-start space-x-3">
        <MessageSquare className="h-5 w-5 text-muted-foreground mt-0.5" />
        <div className="space-y-1 w-full">
          <p className="text-sm font-medium leading-none">
            Testimonials & References
          </p>
          {user.references ? (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap bg-gray-50 p-3 rounded-md border mt-1">
              {user.references}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              No testimonials provided
            </p>
          )}
        </div>
      </div>

      {/* Logbook File */}
      <div className="flex items-start space-x-3">
        <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
        <div className="space-y-1 flex justify-between items-center w-full pr-2">
          <div>
            <p className="text-sm font-medium leading-none">Logbook</p>
            {user.logbook_file ? (
              <p className="text-sm text-muted-foreground">Logbook uploaded</p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No logbook uploaded
              </p>
            )}
          </div>
          {user.logbook_file && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="text-xs">View</span>
            </Button>
          )}
        </div>
      </div>

      {/* Testimonial Document */}
      <div className="flex items-start space-x-3">
        <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
        <div className="space-y-1 flex justify-between items-center w-full pr-2">
          <div>
            <p className="text-sm font-medium leading-none">
              Testimonial Document
            </p>
            {user.testimonial_file ? (
              <p className="text-sm text-muted-foreground">
                Testimonial document uploaded
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No testimonial document uploaded
              </p>
            )}
          </div>
          {user.testimonial_file && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="text-xs">View</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdditionalInfoSection;
