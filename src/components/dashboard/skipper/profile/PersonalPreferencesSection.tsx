
import { User, Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PreferencesProps {
  preferences: {
    isSmoker: boolean;
    allowsKids: boolean;
    allowsPets: boolean;
    lgbtqFriendly: boolean;
    hasVisibleTattoos: boolean;
  };
}

const PersonalPreferencesSection = ({ preferences }: PreferencesProps) => {
  const PreferenceItem = ({ label, value, testId }: { label: string; value: boolean; testId?: string }) => (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-100" data-testid={testId}>
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-1">
        {value ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <X className="h-4 w-4 text-red-500" />
        )}
        <Badge variant={value ? "default" : "secondary"} className="ml-0.5">
          {value ? "Yes" : "No"}
        </Badge>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <h3 className="text-md font-medium">Personal Preferences</h3>
      <div className="flex items-start space-x-3">
        <User className="h-5 w-5 text-muted-foreground mt-0.5" />
        <div className="space-y-2 w-full">
          <p className="text-sm font-medium leading-none">Preferences</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4 mt-2 bg-gray-50 p-3 rounded-xl border w-full">
            <PreferenceItem label="Smoker" value={preferences.isSmoker} testId="pref-smoker" />
            <PreferenceItem label="Allows Kids" value={preferences.allowsKids} testId="pref-kids" />
            <PreferenceItem label="Allows Pets" value={preferences.allowsPets} testId="pref-pets" />
            <PreferenceItem label="LGBTQ+ Friendly" value={preferences.lgbtqFriendly} testId="pref-lgbtq" />
            <PreferenceItem label="Has Visible Tattoos" value={preferences.hasVisibleTattoos} testId="pref-tattoos" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalPreferencesSection;
