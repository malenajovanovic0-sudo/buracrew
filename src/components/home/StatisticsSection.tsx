
import { Award, Flag, Percent, Users } from "lucide-react";
const StatisticsSection = () => {
  return <section className="py-12 md:py-16 bg-slate-50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-8 md:mb-12">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-gray-100 text-navy text-sm font-medium mb-3 md:mb-4">
            By The Numbers
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-navy mb-3 md:mb-5">
            Bura's Growing Community
          </h2>
          <p className="text-base md:text-lg text-navy/70">
            Our platform connects maritime professionals from around the world
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8 max-w-6xl mx-auto">
          <div className="bg-white p-5 md:p-6 rounded-xl shadow-sm text-center transform transition-transform hover:scale-105 border border-black/10">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-navy" />
            </div>
            <div className="text-2xl md:text-3xl font-bold text-navy mb-1">200+</div>
            <div className="text-sm md:text-base font-medium text-navy/70">Qualified Skippers</div>
          </div>
          
          <div className="bg-white p-5 md:p-6 rounded-xl shadow-sm text-center transform transition-transform hover:scale-105 border border-black/10">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Percent className="h-6 w-6 text-navy" />
            </div>
            <div className="text-2xl md:text-3xl font-bold text-navy mb-1">15%</div>
            <div className="text-sm md:text-base font-medium text-navy/70">Women in Maritime</div>
          </div>
          
          <div className="bg-white p-5 md:p-6 rounded-xl shadow-sm text-center transform transition-transform hover:scale-105 border border-black/10">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Flag className="h-6 w-6 text-navy" />
            </div>
            <div className="text-2xl md:text-3xl font-bold text-navy mb-1">28+</div>
            <div className="text-sm md:text-base font-medium text-navy/70">Nationalities</div>
          </div>
          
          <div className="bg-white p-5 md:p-6 rounded-xl shadow-sm text-center transform transition-transform hover:scale-105 border border-black/10">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="h-6 w-6 text-navy" />
            </div>
            <div className="text-2xl md:text-3xl font-bold text-navy mb-1">95%</div>
            <div className="text-sm md:text-base font-medium text-navy/70">Charter Satisfaction</div>
          </div>
        </div>
      </div>
    </section>;
};
export default StatisticsSection;
