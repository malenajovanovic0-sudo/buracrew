
import { Sailboat, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CrewLearnMoreProps {
  onBack: () => void;
}

const CrewLearnMore = ({ onBack }: CrewLearnMoreProps) => {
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
        <div className="h-16 w-16 bg-sky-50 rounded-full flex items-center justify-center">
          <Sailboat className="h-8 w-8 text-sky-600" />
        </div>
      </div>

      <h1 className="text-3xl font-bold text-navy-900 text-center mb-8">
        For Skippers and Crew: Find Jobs, Manage Contracts, and Stay Connected Onboard
      </h1>

      <div className="text-gray-600 mb-10 leading-relaxed">
        <p className="mb-8">
          BuraCrew connects skippers and crew members with charter companies through an AI-powered 
          matching system, ensuring you find the right opportunities that match your skills and preferences.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Find the Right Opportunities
          </h2>
          <p className="text-gray-600">
            BuraCrew connects skippers and crew members with charter companies through an AI-powered matching system. 
            Crew members can browse available roles, apply directly, and set their preferences for specific types of trips, 
            such as family-friendly charters or non-smoking environments. The platform ensures that crew members are paired 
            with the right charter operations based on their experience, availability, and guest compatibility.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Everything in One Place – Full Crew Dashboard
          </h2>
          <p className="text-gray-600">
            BuraCrew provides a centralized dashboard where crew members can manage everything in one place. 
            The integrated messaging system allows direct communication with charter management and fellow crew members, 
            keeping all job-related conversations organized. The platform also includes real-time weather updates, 
            an interactive navigation map, and live security alerts, ensuring skippers and crew have all necessary 
            information before and during a trip.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Stay Organized with a Structured Booking System
          </h2>
          <p className="text-gray-600">
            An availability calendar helps crew members manage their schedules and bookings efficiently, 
            preventing double bookings and last-minute scheduling conflicts. Automated reminders ensure that 
            skippers and crew stay on top of trip schedules, contract deadlines, and payment due dates.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Seamless Payments & Digital Contracts
          </h2>
          <p className="text-gray-600">
            BuraCrew eliminates verbal agreements and paper contracts by providing secure digital contracts 
            that ensure fair and clear terms before a job begins. Payments are processed instantly through 
            PayPal, Apple Pay, or bank transfer, eliminating the hassle of cash payments. A structured payment 
            tracking system ensures that all transactions are transparent and dispute-free.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-navy-800">
            Reputation Building & Career Growth
          </h2>
          <p className="text-gray-600">
            A rating and review system allows skippers and crew to build credibility, making it easier to 
            secure better jobs with top-tier charter companies. Verified profiles help professionals showcase 
            their experience, skills, and certifications, ensuring they stand out in a competitive market.
          </p>
        </div>
      </div>

      <div className="mt-12 p-6 bg-sky-50 rounded-lg">
        <p className="text-navy-800 font-medium text-center">
          BuraCrew is designed for skippers, hostesses, deckhands, chefs, and other yacht crew members who want structured 
          job placements, seamless communication, and secure payments within professional charter organizations.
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

export default CrewLearnMore;
