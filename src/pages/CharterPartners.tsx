
import React from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { 
  HeroSection,
  BenefitsSection,
  PartnersSection,
  CTASection
} from "@/components/charter-partners";

const CharterPartners = () => {
  return (
    <div className="min-h-screen bg-white font-montserrat">
      <Helmet>
        <title>Charter Partners — Hire Verified Crew with BuraCrew</title>
        <meta name="description" content="Why leading charter companies partner with BuraCrew to source verified skippers and crew, manage bookings, and streamline operations across the Adriatic." />
        <link rel="canonical" href="https://buracrew.lovable.app/charter-partners" />
        <meta property="og:title" content="Charter Partners — BuraCrew" />
        <meta property="og:description" content="Benefits and tools for charter companies partnering with BuraCrew." />
        <meta property="og:url" content="https://buracrew.lovable.app/charter-partners" />
        <meta property="og:type" content="website" />
      </Helmet>
      <Navbar />
      <HeroSection />
      <BenefitsSection />
      {/* PartnersSection removed - no reviews yet */}
      <CTASection />
      <Footer />
    </div>
  );
};

export default CharterPartners;
