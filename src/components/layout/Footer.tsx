import { Anchor } from "lucide-react";
import { Link } from "react-router-dom";
const Footer = () => {
  return <footer className="bg-navy text-white py-8 md:py-10">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Anchor className="h-5 w-5 md:h-6 md:w-6 text-white" />
              <span className="font-bold text-lg md:text-xl">BuraCrew</span>
            </div>
            <p className="text-white/60 mb-4 text-sm md:text-base">
              Connecting maritime professionals and charter companies worldwide.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-3 md:mb-4 text-sm md:text-base">For Crew</h4>
            <ul className="space-y-2">
              <li><Link to="/register" className="text-white/60 hover:text-white transition-colors text-xs md:text-sm">Create Profile</Link></li>
              <li><a href="#" className="text-white/60 hover:text-white transition-colors text-xs md:text-sm">Career Resources</a></li>
              <li><Link to="/#faqs" className="text-white/60 hover:text-white transition-colors text-xs md:text-sm">FAQs</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-3 md:mb-4 text-sm md:text-base">For Charters</h4>
            <ul className="space-y-2">
              <li><Link to="/login" className="text-white/60 hover:text-white transition-colors text-xs md:text-sm">Find Crew</Link></li>
              <li><Link to="/charter-partners" className="text-white/60 hover:text-white transition-colors text-xs md:text-sm">Partner With Us</Link></li>
              <li><a href="#" className="text-white/60 hover:text-white transition-colors text-xs md:text-sm">Pricing</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-3 md:mb-4 text-sm md:text-base">Contact Us</h4>
            <ul className="space-y-2">
              <li><a href="mailto:office@buracrew.com" className="text-white/60 hover:text-white transition-colors text-xs md:text-sm break-all">office@buracrew.com</a></li>
              <li><a href="tel:+447562265755" className="text-white/60 hover:text-white transition-colors text-xs md:text-sm">+44 7562265755</a></li>
              <li className="text-white/40 pt-4 text-xs sm:text-sm">© 2025 BuraCrew. All rights reserved.</li>
            </ul>
          </div>
        </div>
      </div>
    </footer>;
};
export default Footer;