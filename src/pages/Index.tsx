
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/home/Hero";
import CrewProfiles from "@/components/home/CrewProfiles";
import WorldClocks from "@/components/home/WorldClocks";
import AiTechnologySection from "@/components/home/AiTechnologySection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import StatisticsSection from "@/components/home/StatisticsSection";
import CallToActionSection from "@/components/home/CallToActionSection";
import FAQSection from "@/components/home/FAQSection";
import { Helmet } from "react-helmet-async";

const FAQS = [
  { q: "How does BuraCrew match me with the right crew?", a: "Our AI-powered system analyzes your requirements, yacht specifications, and charter details to match you with crew members who have the exact skills, certifications, and availability you need." },
  { q: "What kind of maritime professionals can I find on BuraCrew?", a: "BuraCrew offers skilled and verified skippers, with deckhands, engineers, chefs and stewards/stewardesses coming soon. All crew members are verified and their qualifications are thoroughly checked." },
  { q: "How can I verify crew credentials?", a: "All credentials and certifications uploaded by crew members are verified by our team. You can view digital copies of certificates, licenses, and references directly on their profiles." },
  { q: "What are the costs of using BuraCrew?", a: "Charter companies choose from subscription plans based on hiring needs. Crew members create profiles and apply for positions at no cost." },
  { q: "How far in advance should I book crew members?", a: "We recommend booking crew at least 4-6 weeks in advance for peak season charters." },
];

const Index = () => {
  return (
    <div className="min-h-screen font-montserrat">
      <Helmet>
        <title>BuraCrew — Find Verified Yacht Skippers & Charter Crew</title>
        <meta name="description" content="BuraCrew matches charter companies with verified skippers, hostesses, chefs and deckhands across the Adriatic and Mediterranean. Smart matching, verified credentials, one dashboard." />
        <link rel="canonical" href="https://buracrew.lovable.app/" />
        <meta property="og:title" content="BuraCrew — Find Verified Yacht Skippers & Charter Crew" />
        <meta property="og:description" content="Smart matching between charter companies and verified maritime crew across the Adriatic and Mediterranean." />
        <meta property="og:url" content="https://buracrew.lovable.app/" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "BuraCrew",
          url: "https://buracrew.lovable.app/",
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map(f => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        })}</script>
      </Helmet>
      <Navbar />
      <main className="pt-16">
        <Hero />
        <AiTechnologySection />
        <HowItWorksSection />
        <StatisticsSection />
        <WorldClocks />
        <CrewProfiles />
        <FAQSection />
        <CallToActionSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;

