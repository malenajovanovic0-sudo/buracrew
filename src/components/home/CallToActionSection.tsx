import { Button } from "@/components/ui/button";
import { Globe, ShieldCheck, Star, Users } from "lucide-react";
import { Link } from "react-router-dom";
const CallToActionSection = () => {
  return <section className="py-12 md:py-20 bg-slate-200">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-10">
          <div className="lg:w-1/2">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-navy mb-3 md:mb-5">
              Ready to find your perfect crew?
            </h2>
            <p className="text-base md:text-lg text-navy/80 mb-6 md:mb-8">
              BuraCrew helps you connect with qualified maritime professionals to ensure a smooth and enjoyable experience on your vessel.
            </p>
            
            <div className="flex flex-wrap gap-3 md:gap-4">
              <Link to="/login">
                <Button className="bg-[#2E5A88] hover:bg-[#254a70] hover:translate-y-[-2px] hover:shadow-md rounded-xl px-6 md:px-8 py-2 md:py-2.5 text-sm md:text-base">
                  Find Crew
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" className="text-[#2E5A88] border-[#2E5A88] hover:bg-[#2E5A88]/10 hover:translate-y-[-2px] hover:shadow-md rounded-xl px-6 md:px-8 py-2 md:py-2.5 text-sm md:text-base">
                  Create Profile
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="lg:w-1/2 bg-white rounded-xl p-5 md:p-8 border border-black/10 shadow-sm w-full mt-8 lg:mt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
              <div className="flex gap-3 md:gap-4">
                <div className="mt-1 shrink-0">
                  <Globe className="h-5 w-5 md:h-6 md:w-6 text-navy" />
                </div>
                <div>
                  <h3 className="text-navy font-semibold text-base md:text-lg mb-1 md:mb-2">Global Reach</h3>
                  <p className="text-navy/70 text-sm md:text-base">
                    Connect with maritime professionals from around the world.
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3 md:gap-4">
                <div className="mt-1 shrink-0">
                  <Star className="h-5 w-5 md:h-6 md:w-6 text-navy" />
                </div>
                <div>
                  <h3 className="text-navy font-semibold text-base md:text-lg mb-1 md:mb-2">Verified Profiles</h3>
                  <p className="text-navy/70 text-sm md:text-base">
                    All crew members are vetted for quality assurance.
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3 md:gap-4">
                <div className="mt-1 shrink-0">
                  <ShieldCheck className="h-5 w-5 md:h-6 md:w-6 text-navy" />
                </div>
                <div>
                  <h3 className="text-navy font-semibold text-base md:text-lg mb-1 md:mb-2">Secure Payments</h3>
                  <p className="text-navy/70 text-sm md:text-base">
                    Your bookings and payments are protected and secure.
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3 md:gap-4">
                <div className="mt-1 shrink-0">
                  <Users className="h-5 w-5 md:h-6 md:w-6 text-navy" />
                </div>
                <div>
                  <h3 className="text-navy font-semibold text-base md:text-lg mb-1 md:mb-2">Dedicated Support</h3>
                  <p className="text-navy/70 text-sm md:text-base">
                    Our team is here to help throughout the booking process.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>;
};
export default CallToActionSection;