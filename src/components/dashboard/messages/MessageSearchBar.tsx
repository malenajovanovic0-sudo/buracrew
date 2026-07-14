
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface MessageSearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

const MessageSearchBar = ({ searchTerm, onSearchChange }: MessageSearchBarProps) => {
  return (
    <div className="relative">
      <Input 
        placeholder="Search messages..." 
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="pl-9 rounded-full"
      />
      <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
    </div>
  );
};

export default MessageSearchBar;
