
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Sailboat, 
  Car, 
  Waves, 
  Languages, 
  ChefHat, 
  Utensils,
  LifeBuoy
} from "lucide-react";
import {
  RadioGroup,
  RadioGroupItem
} from "@/components/ui/radio-group";

const crewPreferences = [
  { value: "sailing", label: "Prefers sailing", icon: <Sailboat className="h-4 w-4" /> },
  { value: "motor", label: "Prefers motor cruising", icon: <Car className="h-4 w-4" /> },
  { value: "rough-seas", label: "Experienced with rough seas", icon: <Waves className="h-4 w-4" /> },
  { value: "multilingual", label: "Multilingual", icon: <Languages className="h-4 w-4" /> },
  { value: "cooking", label: "Cooking skills", icon: <ChefHat className="h-4 w-4" /> },
  { value: "service", label: "High-end service experience", icon: <Utensils className="h-4 w-4" /> },
  { value: "water-sports", label: "Water sports instruction", icon: <LifeBuoy className="h-4 w-4" /> },
];

interface CrewPreferencesSectionProps {
  preferenceType: string;
  setPreferenceType: (value: string) => void;
  selectedPreferences: string[];
  setSelectedPreferences: (value: string[]) => void;
}

const CrewPreferencesSection = ({ 
  preferenceType, 
  setPreferenceType,
  selectedPreferences,
  setSelectedPreferences
}: CrewPreferencesSectionProps) => {
  
  const handlePreferenceChange = (checked: boolean, value: string) => {
    if (checked) {
      setSelectedPreferences([...selectedPreferences, value]);
    } else {
      setSelectedPreferences(selectedPreferences.filter(pref => pref !== value));
    }
  };

  return (
    <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
      <h3 className="text-md font-medium text-gray-900">Crew Preferences</h3>
      
      <div className="space-y-2">
        <Label>Boat Preference</Label>
        <RadioGroup value={preferenceType} onValueChange={setPreferenceType}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="any" id="preference-any" />
            <label htmlFor="preference-any" className="text-sm">Any</label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="sailing" id="preference-sailing" />
            <label htmlFor="preference-sailing" className="text-sm flex items-center gap-1">
              <Sailboat className="h-4 w-4" />
              Sailing
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="motor" id="preference-motor" />
            <label htmlFor="preference-motor" className="text-sm flex items-center gap-1">
              <Car className="h-4 w-4" />
              Motor cruising
            </label>
          </div>
        </RadioGroup>
      </div>
      
      <div className="space-y-2">
        <Label>Additional Skills & Experience (Select all that apply)</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {crewPreferences.filter(pref => pref.value !== 'sailing' && pref.value !== 'motor').map((preference) => (
            <div key={preference.value} className="flex items-start space-x-2">
              <Checkbox 
                id={`preference-${preference.value}`}
                checked={selectedPreferences.includes(preference.value)}
                onCheckedChange={(checked) => 
                  handlePreferenceChange(checked as boolean, preference.value)
                }
              />
              <div className="grid gap-1.5 leading-none">
                <label
                  htmlFor={`preference-${preference.value}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1"
                >
                  {preference.icon}
                  {preference.label}
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CrewPreferencesSection;
