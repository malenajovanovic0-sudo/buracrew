import React from "react";
import { motion } from "framer-motion";
const PartnersSection = () => {
  const fadeIn = {
    hidden: {
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6
      }
    }
  };
  return <section className="py-16 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Partner logos/testimonials would go here */}
          {[1, 2, 3].map(item => <motion.div key={item} initial="hidden" whileInView="visible" viewport={{
          once: true
        }} variants={fadeIn} className="bg-slate-50 p-6 rounded-lg text-center">
              <div className="w-24 h-24 bg-slate-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-slate-400 text-sm">Logo</span>
              </div>
              <p className="text-navy/80 italic mb-4">
                "BuraCrew has revolutionized how we find qualified crew members for our charters."
              </p>
              <p className="font-medium text-navy">Charter Company Name</p>
              <p className="text-sm text-navy/60">Location</p>
            </motion.div>)}
        </div>
      </div>
    </section>;
};
export default PartnersSection;