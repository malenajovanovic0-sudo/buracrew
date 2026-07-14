
import { Anchor, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CharterLearnMoreProps {
  onBack: () => void;
}

const CharterLearnMore = ({ onBack }: CharterLearnMoreProps) => {
  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-sm">
      <Button 
        variant="ghost" 
        onClick={onBack} 
        className="mb-6 text-sky-600 hover:text-sky-700 hover:bg-sky-50"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Registration
      </Button>

      <div className="flex justify-center mb-6">
        <div className="h-16 w-16 bg-navy-50 rounded-full flex items-center justify-center">
          <Anchor className="h-8 w-8 text-navy-600" />
        </div>
      </div>

      <h1 className="text-3xl font-bold text-navy-900 text-center mb-8">
        For Charter Companies: Efficient Crew Hiring, Management, and Payment Processing
      </h1>

      <div className="text-gray-600 mb-10 leading-relaxed">
        <p className="mb-8">
          BuraCrew is designed exclusively for charter companies, eliminating the inefficiencies of manual hiring 
          and outdated recruitment processes.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Hire Qualified Skippers and Crew with AI Matching
          </h2>
          <p className="text-gray-600">
            The platform provides instant access to a verified database of professional skippers and crew members, 
            allowing charter companies to quickly find the right candidates. Smart filters help refine searches based 
            on experience, language skills, availability, and guest compatibility, ensuring the best match for each vessel.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Efficient Operations – Everything in One Place
          </h2>
          <p className="text-gray-600">
            Charter companies can manage entire fleets through a single platform, reducing administrative work and 
            improving operational efficiency. The crew calendar system helps track availability, assign crew members, 
            and prevent scheduling conflicts. The built-in messaging system enables direct communication with crew, 
            keeping everything streamlined.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Integrated Weather and Navigation Tools
          </h2>
          <p className="text-gray-600">
            Integrated weather tracking, navigation tools, and real-time security alerts ensure that both charters 
            and crew are prepared for every journey. This comprehensive approach to maritime operations enhances 
            safety and efficiency for all parties.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Simplified Payments and Contracts
          </h2>
          <p className="text-gray-600">
            BuraCrew automates crew payments and contracts, ensuring smooth transactions and reducing paperwork. 
            Charter companies can instantly generate legally binding digital contracts and process payments securely 
            via PayPal, Apple Pay, or bank transfer. The expense tracking dashboard provides an overview of all 
            payroll costs, making financial management more transparent.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Maintain Quality with Ratings and Reviews
          </h2>
          <p className="text-gray-600">
            To ensure the highest level of service, BuraCrew includes a crew performance tracking system that allows 
            charter companies to rate and review skippers and crew members. This helps operators hire only top-rated 
            professionals while building a list of preferred crew members for future trips.
          </p>
        </div>
      </div>

      <div className="mt-12 p-6 bg-navy-50 rounded-lg">
        <p className="text-navy-800 font-medium text-center">
          BuraCrew is built exclusively for charter fleet operators, vessel managers, and large-scale charter companies 
          that need a structured, professional, and highly efficient solution for managing their crews.
        </p>
      </div>

      <div className="mt-10 flex justify-center">
        <Button 
          onClick={onBack} 
          className="bg-sky-500 hover:bg-sky-600 text-white px-8"
        >
          Back to Registration
        </Button>
      </div>
    </div>
  );
};

export default CharterLearnMore;
