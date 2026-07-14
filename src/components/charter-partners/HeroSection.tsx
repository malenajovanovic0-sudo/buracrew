import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
const HeroSection = () => {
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
  return <section className="pt-32 pb-8 bg-gradient-to-b from-sky-50 to-white bg-slate-950">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1 initial="hidden" animate="visible" variants={fadeIn} className="text-3xl md:text-5xl font-bold text-navy mb-3">
            Charter Partners
          </motion.h1>
          <motion.p initial="hidden" animate="visible" variants={fadeIn} className="text-lg md:text-xl text-navy/70 mb-6">
            Join the growing network of charter companies that use BuraCrew to find qualified professionals 
            and streamline their maritime operations.
          </motion.p>
          <motion.div initial="hidden" animate="visible" variants={fadeIn} className="flex justify-center mb-4">
            <Link to="/register" className="w-full max-w-md">
              <Button className="bg-[#2E5A88] hover:bg-[#254a70] text-white rounded-xl px-8 py-6 h-auto w-full">
                Become a Partner
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>;
};
export default HeroSection;