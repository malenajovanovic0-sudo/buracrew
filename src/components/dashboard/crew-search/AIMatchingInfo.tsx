
import { CircleHelp } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const AIMatchingInfo = () => {
  return (
    <div className="bg-slate-50 rounded-lg p-4 mb-6 border border-slate-200">
      <div className="flex items-center gap-2 mb-2">
        <div className="bg-ocean-100 p-2 rounded-full">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-ocean-600"
          >
            <path d="M12 2c1.7 0 3 1.3 3 3 0 1.3-.8 2.4-2 2.8v.2c3.1.9 5 3.1 5 6v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-1c0-2.9 1.9-5.1 5-6v-.2c-1.2-.4-2-1.5-2-2.8 0-1.7 1.3-3 3-3" />
            <path d="M6.3 21h11.4" />
            <path d="m17 6-5 4-5-4" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          AI-Powered Crew Matching
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <CircleHelp className="h-4 w-4 text-gray-500" />
              </TooltipTrigger>
              <TooltipContent className="max-w-sm">
                <p>Our AI algorithm analyzes multiple factors including crew experience, guest preferences, and vessel requirements to find your perfect match.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </h3>
      </div>
      <p className="text-sm text-gray-600">
        Our advanced matching algorithm considers your specific guest needs and vessel requirements to find the most compatible crew members. More details about your guests and preferences help us make better matches.
      </p>
    </div>
  );
};

export default AIMatchingInfo;
