import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
const Hero = () => {
  return <div className="relative min-h-[85vh] flex items-center wave-container overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-[#093C80]/60 to-[#093C80]/40 z-10 bg-gray-700"></div>

      {/* Background Image */}
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-90" style={{
      backgroundImage: "url('/lovable-uploads/fca4c1c5-ceea-4b62-b0d9-7db27c3c9ead.png')",
      backgroundPosition: "center center",
      filter: "saturate(1.1)"
    }}></div>

      {/* Wave Effects */}
      <div className="ocean-wave"></div>
      <div className="ocean-wave"></div>
      <div className="ocean-wave"></div>

      <div className="container mx-auto px-4 md:px-6 relative z-20">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="opacity-0 animate-fade-in-up" style={{
          animationDelay: "0.05s",
          animationFillMode: "forwards"
        }}>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium mb-6 font-montserrat">
              <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></div>
              <span>Maritime professionals platform</span>
            </div>
          </div>

          <h1 className="text-white text-2xl md:text-4xl lg:text-5xl font-medium mb-3 leading-tight opacity-0 animate-fade-in-up font-montserrat" style={{
          animationDelay: "0.15s",
          animationFillMode: "forwards"
        }}>
            <span className="text-gray-100 font-bold block mb-2">BuraCrew
          </span>
            <span className="whitespace-normal md:whitespace-nowrap">Smarter Crew. Seamless Charters.</span>
          </h1>

          <p className="text-white/80 text-lg mb-8 max-w-2xl opacity-0 animate-fade-in-up font-montserrat" style={{
          animationDelay: "0.25s",
          animationFillMode: "forwards"
        }}>
            Where charters find the right crew — and crew build lasting reputations.
          </p>

          <div className="opacity-0 animate-fade-in-up flex flex-col sm:flex-row gap-4 w-full sm:w-auto" style={{
          animationDelay: "0.35s",
          animationFillMode: "forwards"
        }}>
            <Link to="/login">
              <Button className="bg-[#2E5A88] hover:bg-[#254a70] text-white px-8 py-6 text-lg rounded-xl font-montserrat">
                Find Your Crew
              </Button>
            </Link>
            <Link to="/login">
              <Button className="bg-[#2E5A88] hover:bg-[#254a70] text-white px-8 py-6 text-lg rounded-xl font-montserrat">
                Become The Crew
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Trusted by text - moved to bottom */}
      <div className="absolute bottom-8 left-0 right-0 text-center z-20">
        <div className="opacity-0 animate-fade-in-up" style={{
        animationDelay: "0.45s",
        animationFillMode: "forwards"
      }}>
          <div className="text-white/60 text-sm font-medium font-montserrat">
            Trusted by leading charter companies across the Adriatic and beyond.
          </div>
        </div>
      </div>
    </div>;
};
export default Hero;