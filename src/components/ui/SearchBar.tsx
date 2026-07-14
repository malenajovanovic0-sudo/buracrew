
import { Search, MapPin, Briefcase } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

interface SearchBarProps {
  placeholder?: string;
  locationPlaceholder?: string;
  buttonText?: string;
  className?: string;
}

const SearchBar = ({
  placeholder = "Search for jobs or crew...",
  locationPlaceholder = "Location",
  buttonText = "Search",
  className = "",
}: SearchBarProps) => {
  const [jobType, setJobType] = useState("All Job Types");

  return (
    <div className={`bg-white p-4 rounded-lg shadow-lg ${className}`}>
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            type="text"
            placeholder={placeholder}
            className="pl-10 bg-gray-50 border border-gray-200 h-12"
          />
        </div>
        
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            type="text"
            placeholder={locationPlaceholder}
            className="pl-10 bg-gray-50 border border-gray-200 h-12"
          />
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-12 border border-gray-200 bg-gray-50 text-gray-700 flex justify-between items-center gap-2">
              <Briefcase className="h-4 w-4" />
              <span>{jobType}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            className="bg-white border border-gray-200 shadow-lg rounded-md"
            sideOffset={4}
          >
            <DropdownMenuItem onClick={() => setJobType("All Job Types")} className="hover:bg-gray-50">
              All Job Types
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setJobType("Full-time")} className="hover:bg-gray-50">
              Full-time
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setJobType("Contract")} className="hover:bg-gray-50">
              Contract
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setJobType("Seasonal")} className="hover:bg-gray-50">
              Seasonal
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setJobType("Freelance")} className="hover:bg-gray-50">
              Freelance
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        <Button className="h-12 bg-ocean-600 hover:bg-ocean-700 text-white">
          {buttonText}
        </Button>
      </div>
    </div>
  );
};

export default SearchBar;
