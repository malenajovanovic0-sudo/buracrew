
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Users, 
  Heart, 
  Martini, 
  Baby, 
  Briefcase, 
  Music
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const guestTypes = [
  { value: "family", label: "Family with children", icon: <Heart className="h-4 w-4" /> },
  { value: "friends", label: "Group of friends", icon: <Users className="h-4 w-4" /> },
  { value: "bachelorette", label: "Bachelorette party", icon: <Martini className="h-4 w-4" /> },
  { value: "bachelor", label: "Bachelor party", icon: <Martini className="h-4 w-4" /> },
  { value: "young-children", label: "Young children onboard", icon: <Baby className="h-4 w-4" /> },
  { value: "business", label: "Business/Corporate", icon: <Briefcase className="h-4 w-4" /> },
  { value: "celebration", label: "Celebration/Event", icon: <Music className="h-4 w-4" /> },
];

const guestCounts = [
  { value: "1-2", label: "1-2 guests" },
  { value: "3-4", label: "3-4 guests" },
  { value: "5-6", label: "5-6 guests" },
  { value: "7-8", label: "7-8 guests" },
  { value: "9-12", label: "9-12 guests" },
  { value: "12+", label: "12+ guests" },
];

interface GuestInfoSectionProps {
  guestCount: string;
  setGuestCount: (value: string) => void;
  guestTypes: string[];
  setGuestTypes: (value: string[]) => void;
}

const GuestInfoSection = ({ 
  guestCount, 
  setGuestCount, 
  guestTypes: selectedGuestTypes, 
  setGuestTypes
}: GuestInfoSectionProps) => {
  
  const handleGuestTypeChange = (checked: boolean, value: string) => {
    if (checked) {
      setGuestTypes([...selectedGuestTypes, value]);
    } else {
      setGuestTypes(selectedGuestTypes.filter(type => type !== value));
    }
  };

  return (
    <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
      <h3 className="text-md font-medium text-gray-900">About Your Guests</h3>
      
      <div className="space-y-2">
        <Label htmlFor="guest-count">Number of Guests</Label>
        <Select value={guestCount} onValueChange={setGuestCount}>
          <SelectTrigger id="guest-count">
            <SelectValue placeholder="Select guest count" />
          </SelectTrigger>
          <SelectContent>
            {guestCounts.map((count) => (
              <SelectItem key={count.value} value={count.value}>
                {count.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="space-y-2">
        <Label>Guest Type (Select all that apply)</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {guestTypes.map((type) => (
            <div key={type.value} className="flex items-start space-x-2">
              <Checkbox 
                id={`guest-type-${type.value}`}
                checked={selectedGuestTypes.includes(type.value)}
                onCheckedChange={(checked) => 
                  handleGuestTypeChange(checked as boolean, type.value)
                }
              />
              <div className="grid gap-1.5 leading-none">
                <label
                  htmlFor={`guest-type-${type.value}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1"
                >
                  {type.icon}
                  {type.label}
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GuestInfoSection;
