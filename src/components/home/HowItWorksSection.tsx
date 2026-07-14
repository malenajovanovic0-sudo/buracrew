
import { Anchor, Ship, Users } from "lucide-react";
const HowItWorksSection = () => {
  return <section id="how-it-works" className="py-12 md:py-20 bg-slate-50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-10 md:mb-16">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-gray-100 text-navy text-sm font-medium mb-4">
            Simple Process
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-navy mb-4 md:mb-5">
            How Bura Works
          </h2>
          <p className="text-base md:text-lg text-navy/80">
            Our platform helps charter companies build crews faster, smarter, and more reliably—entirely online.
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 md:gap-10 max-w-5xl mx-auto">
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-gray-100 flex items-center justify-center mb-5 md:mb-6">
              <Anchor className="h-7 w-7 md:h-8 md:w-8 text-navy" />
            </div>
            <h3 className="text-lg md:text-xl font-semibold text-navy mb-2 md:mb-3">Find Qualified Crew</h3>
            <p className="text-sm md:text-base text-navy/70">
              Browse through our roster of verified B-Skippers, B-Hostess, B-Deckhand, and B-Chef professionals.
            </p>
          </div>
          
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-gray-100 flex items-center justify-center mb-5 md:mb-6">
              <Ship className="h-7 w-7 md:h-8 md:w-8 text-navy" />
            </div>
            <h3 className="text-lg md:text-xl font-semibold text-navy mb-2 md:mb-3">Book Your Crew</h3>
            <p className="text-sm md:text-base text-navy/70">
              Select the ideal crew members and reserve their services for your desired dates.
            </p>
          </div>
          
          <div className="flex flex-col items-center text-center sm:col-span-2 md:col-span-1 sm:max-w-xs sm:mx-auto md:max-w-none">
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-gray-100 flex items-center justify-center mb-5 md:mb-6">
              <Users className="h-7 w-7 md:h-8 md:w-8 text-navy" />
            </div>
            <h3 className="text-lg md:text-xl font-semibold text-navy mb-2 md:mb-3">Secure Payment</h3>
            <p className="text-sm md:text-base text-navy/70">
              Finalize your booking with our secure payment system and prepare for your journey.
            </p>
          </div>
        </div>
      </div>
    </section>;
};
export default HowItWorksSection;
