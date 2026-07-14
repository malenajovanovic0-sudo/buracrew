import React from "react";
import { motion } from "framer-motion";
import { Users, Clock, MessageSquare, Star, Ship, ShieldCheck } from "lucide-react";
const BenefitsSection = () => {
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
  const staggerChildren = {
    hidden: {
      opacity: 0
    },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };
  const benefits = [{
    icon: <Users className="h-6 w-6 text-ocean-600" />,
    title: "Qualified Professionals",
    description: "Access a database of verified maritime professionals with proven track records and relevant certifications."
  }, {
    icon: <Clock className="h-6 w-6 text-ocean-600" />,
    title: "Time Savings",
    description: "Reduce recruitment time by up to 60% with our specialized platform designed for maritime needs."
  }, {
    icon: <MessageSquare className="h-6 w-6 text-ocean-600" />,
    title: "Streamlined Communication",
    description: "All your crew communications in one place - no more scattered emails, texts, and calls."
  }, {
    icon: <Star className="h-6 w-6 text-ocean-600" />,
    title: "Quality Matches",
    description: "Our AI technology ensures the right crew for your specific vessel, trip type, and client preferences."
  }, {
    icon: <Ship className="h-6 w-6 text-ocean-600" />,
    title: "Industry-Specific",
    description: "Built specifically for charter operations, addressing the unique challenges of maritime staffing."
  }, {
    icon: <ShieldCheck className="h-6 w-6 text-ocean-600" />,
    title: "Risk Reduction",
    description: "Verified profiles, ratings, and review systems help you make safe and informed crew decisions."
  }];
  return <section className="py-8 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-3xl mx-auto text-center mb-8">
          <motion.h2 initial="hidden" whileInView="visible" viewport={{
          once: true
        }} variants={fadeIn} className="text-2xl md:text-3xl font-bold text-navy mb-1">Why Charter Companies Choose BuraCrew</motion.h2>
        </div>

        <motion.div initial="hidden" whileInView="visible" viewport={{
        once: true
      }} variants={staggerChildren} className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {benefits.map((benefit, index) => <motion.div key={index} variants={fadeIn} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 bg-slate-300">
                {benefit.icon}
              </div>
              <h3 className="text-lg font-semibold text-navy mb-2">{benefit.title}</h3>
              <p className="text-navy/70">
                {benefit.description}
              </p>
            </motion.div>)}
        </motion.div>
      </div>
    </section>;
};
export default BenefitsSection;