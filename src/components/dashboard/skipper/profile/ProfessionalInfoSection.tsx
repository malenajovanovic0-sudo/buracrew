import { Briefcase, Navigation, ShieldCheck, Languages } from "lucide-react";
import { User } from "@/types";
import { Badge } from "@/components/ui/badge";

interface ProfessionalInfoSectionProps {
  user: User;
}

const ProfessionalInfoSection = ({ user }: ProfessionalInfoSectionProps) => {
  return (
    <div className="space-y-3">
      <h3 className="text-md font-medium">Professional Information</h3>

      {user.roles && user.roles.length > 0 ? (
        <div className="flex items-start space-x-3">
          <Briefcase className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Roles</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {user.roles.map((role, index) => (
                <Badge key={index} variant="secondary" className="capitalize">
                  {role}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start space-x-3">
          <Briefcase className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Roles</p>
            <p className="text-sm text-muted-foreground italic">
              No roles specified
            </p>
          </div>
        </div>
      )}

      <div className="flex items-start space-x-3">
        {user.education_level ? (
          <>
            <ShieldCheck className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">Education</p>
              <p className="text-sm text-muted-foreground">
                {user.education_level}
              </p>
            </div>
          </>
        ) : (
          <>
            <ShieldCheck className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">Education</p>
              <p className="text-sm text-muted-foreground italic">
                No education specified
              </p>
            </div>
          </>
        )}
      </div>

      {user.work_locations && user.work_locations.length > 0 ? (
        <div className="flex items-start space-x-3">
          <Navigation className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Work Locations</p>
            <p className="text-sm text-muted-foreground">
              {user.work_locations.join(", ")}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start space-x-3">
          <Navigation className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Work Locations</p>
            <p className="text-sm text-muted-foreground italic">
              No work locations specified
            </p>
          </div>
        </div>
      )}

      {user.skipper_license ? (
        <div className="flex items-start space-x-3">
          <ShieldCheck className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Skipper License</p>
            <Badge variant="outline" className="mt-1">
              {user.skipper_license === "license-file.pdf"
                ? "License uploaded"
                : user.skipper_license}
            </Badge>
          </div>
        </div>
      ) : (
        <div className="flex items-start space-x-3">
          <ShieldCheck className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Skipper License</p>
            <p className="text-sm text-muted-foreground italic">
              No license information
            </p>
          </div>
        </div>
      )}

      {user.spoken_languages && user.spoken_languages.length > 0 ? (
        <div className="flex items-start space-x-3">
          <Languages className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Languages</p>
            <p className="text-sm text-muted-foreground">
              {user.spoken_languages.join(", ")}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start space-x-3">
          <Languages className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Languages</p>
            <p className="text-sm text-muted-foreground italic">
              No languages specified
            </p>
          </div>
        </div>
      )}

      {user.years_experience && (
        <div className="flex items-start space-x-3">
          <Briefcase className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">
              Years of Experience
            </p>
            <p className="text-sm text-muted-foreground">
              {user.years_experience}
            </p>
          </div>
        </div>
      )}

      {user.previous_companies && (
        <div className="flex items-start space-x-3">
          <Briefcase className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">
              Previous Companies
            </p>
            <p className="text-sm text-muted-foreground">
              {user.previous_companies}
            </p>
          </div>
        </div>
      )}

      {user.teaching_experience && (
        <div className="flex items-start space-x-3">
          <Briefcase className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">
              Teaching Experience
            </p>
            <Badge variant="outline" className="mt-1">
              Yes
            </Badge>
          </div>
        </div>
      )}

      {user.certificates && user.certificates.length > 0 && (
        <div className="flex items-start space-x-3">
          <ShieldCheck className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-medium leading-none">Certificates</p>
            <p className="text-sm text-muted-foreground">
              {user.certificates.join(", ")}
            </p>
          </div>
        </div>
      )}


    </div>
  );
};

export default ProfessionalInfoSection;
