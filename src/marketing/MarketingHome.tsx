import Hero from "./sections/Hero";
import TrustBar from "./sections/TrustBar";
import Problem from "./sections/Problem";
import HowItWorks from "./sections/HowItWorks";
import ProductShowcase from "./sections/ProductShowcase";
import Proof from "./sections/Proof";
import Vision from "./sections/Vision";
import FinalCTA from "./sections/FinalCTA";

// The home page content. Nav + footer live in App (shared across pages).
const MarketingHome = () => (
  <>
    <Hero />
    <TrustBar />
    <Problem />
    <HowItWorks />
    <ProductShowcase />
    <Proof />
    <Vision />
    <FinalCTA />
  </>
);

export default MarketingHome;
