
import { Brain, Cpu, Zap } from "lucide-react";
const AiTechnologySection = () => {
  return <section className="py-12 md:py-16 text-navy overflow-hidden relative font-montserrat bg-slate-50">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        {/* Quote Section */}
        <div className="max-w-4xl mx-auto text-center mb-12 md:mb-16">
          <blockquote className="text-xl md:text-2xl italic text-navy/80 font-light">"Let's start creating digital footprints of crew experience—verifiable, transparent, and a true guarantee for every mile sailed."  </blockquote>
        </div>
        
        <div className="max-w-5xl mx-auto text-center mb-8 md:mb-10">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-gray-100 text-navy text-sm font-medium mb-3">
            For the Digital Era
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3 md:mb-4 leading-tight">
            The First AI-Powered Maritime <span className="text-navy block sm:inline">Crew Matching System</span>
          </h2>
          
          <p className="text-base md:text-lg text-navy/80 max-w-3xl mx-auto">
            Experience the power of cutting-edge technology — revolutionizing maritime staffing so you never compromise on quality!
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
          <div className="bg-white shadow-sm p-5 md:p-6 rounded-xl border border-black/10 transform transition hover:translate-y-[-4px] md:hover:translate-y-[-8px]">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Brain className="h-5 w-5 text-navy" />
            </div>
            <h3 className="text-lg font-semibold text-navy mb-2">AI-Powered Matching</h3>
            <p className="text-sm text-navy/70">
              Our algorithm finds your ideal crew match based on experience and certifications.
            </p>
          </div>
          
          <div className="bg-white shadow-sm p-5 md:p-6 rounded-xl border border-black/10 transform transition hover:translate-y-[-4px] md:hover:translate-y-[-8px]">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Zap className="h-5 w-5 text-navy" />
            </div>
            <h3 className="text-lg font-semibold text-navy mb-2">Real-Time Availability</h3>
            <p className="text-sm text-navy/70">
              Instantly see qualified professionals available during your charter dates.
            </p>
          </div>
          
          <div className="bg-white shadow-sm p-5 md:p-6 rounded-xl border border-black/10 transform transition hover:translate-y-[-4px] md:hover:translate-y-[-8px] sm:col-span-2 md:col-span-1 sm:max-w-sm sm:mx-auto md:max-w-none">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Cpu className="h-5 w-5 text-navy" />
            </div>
            <h3 className="text-lg font-semibold text-navy mb-2">Predictive Analytics</h3>
            <p className="text-sm text-navy/70">
              Get insights based on charter patterns to ensure optimal experiences.
            </p>
          </div>
        </div>
      </div>
    </section>;
};
export default AiTechnologySection;
