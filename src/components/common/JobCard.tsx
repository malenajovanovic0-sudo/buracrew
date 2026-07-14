
import { Calendar, MapPin, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface JobProps {
  job: {
    id: number;
    title: string;
    company: string;
    location: string;
    type: string;
    salary: string;
    date: string;
    logo: string;
  };
}

const JobCard = ({ job }: JobProps) => {
  return (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover-card transition-all-cubic">
      <div className="relative h-40 overflow-hidden">
        <img
          src={job.logo}
          alt={job.company}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/70 to-transparent"></div>
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
          <h3 className="text-white font-semibold text-xl truncate">{job.title}</h3>
          <Badge variant="outline" className="bg-white/20 text-white border-0 backdrop-blur-sm">
            {job.type}
          </Badge>
        </div>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h4 className="font-medium text-navy-900">{job.company}</h4>
            <div className="flex items-center mt-1 text-gray-500 text-sm">
              <MapPin className="h-4 w-4 mr-1" />
              <span>{job.location}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-5">
          <div className="text-gray-600 text-sm">
            <span>{job.salary}</span>
          </div>
          <div className="flex items-center text-gray-600 text-sm">
            <Clock className="h-4 w-4 mr-2 text-gray-400" />
            <span>Posted {job.date}</span>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <Button className="w-full bg-navy-50 text-navy-700 hover:bg-navy-100">
            View Details
          </Button>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
