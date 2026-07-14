// @ts-nocheck
import { useState } from "react";
import CrewCard from "@/components/common/CrewCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";

// Updated crew data with consistent BuraCrew categories and proper image paths
const crewData = {
  "b-skipper": [{
    id: 1,
    name: "Jack Sparrow",
    role: "B-Skipper",
    experience: "15+ years",
    location: "Florida, USA",
    availability: "Available Now",
    skills: ["Navigation", "Leadership", "Yacht Management"],
    avatar: "/lovable-uploads/32caf3db-b38f-4cc5-a2cc-8e275f307df0.png",
    highestLicense: "RYA Yachtmaster Ocean",
    crewId: "BSK-2023-001",
    languages: [{
      language: "English",
      level: "C2"
    }, {
      language: "Spanish",
      level: "B2"
    }, {
      language: "Portuguese",
      level: "B1"
    }]
  }, {
    id: 2,
    name: "Emma Thompson",
    role: "B-Skipper",
    experience: "8 years",
    location: "Sydney, Australia",
    availability: "From July 2023",
    skills: ["Navigation", "Safety Management", "Crew Leadership"],
    avatar: "/lovable-uploads/ee260509-dcb7-4ff4-b3b6-5c3d030b1109.png",
    highestLicense: "Coastal Skipper License",
    crewId: "BSK-2023-042",
    languages: [{
      language: "English",
      level: "C1"
    }, {
      language: "French",
      level: "B1"
    }]
  }],
  "b-chef": [{
    id: 3,
    name: "David Rodriguez",
    role: "B-Chef",
    experience: "12 years",
    location: "Barcelona, Spain",
    availability: "Available Now",
    skills: ["Fine Dining", "Menu Planning", "Special Diets"],
    avatar: "/lovable-uploads/cc120b6c-4476-487f-8533-be561fa4b93f.png",
    highestLicense: "Culinary Arts Certificate",
    crewId: "BCH-2023-015",
    languages: [{
      language: "Spanish",
      level: "C2"
    }, {
      language: "English",
      level: "C1"
    }, {
      language: "Italian",
      level: "B2"
    }]
  }, {
    id: 6,
    name: "Julia Kim",
    role: "B-Chef",
    experience: "9 years",
    location: "Tokyo, Japan",
    availability: "From June 2023",
    skills: ["International Cuisine", "Pastry", "Dietary Restrictions"],
    avatar: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3",
    highestLicense: "Advanced Culinary Diploma",
    crewId: "BCH-2023-087",
    languages: [{
      language: "Japanese",
      level: "C2"
    }, {
      language: "English",
      level: "B2"
    }, {
      language: "Korean",
      level: "C1"
    }]
  }],
  "b-hostess": [{
    id: 4,
    name: "Sophia Chen",
    role: "B-Hostess",
    experience: "5 years",
    location: "Singapore",
    availability: "From August 2023",
    skills: ["Guest Service", "Event Planning", "Multilingual"],
    avatar: "/lovable-uploads/fb7d3736-f9e7-46f9-8094-77747a2829d8.png",
    highestLicense: "Hospitality Management",
    crewId: "BHT-2023-023",
    languages: [{
      language: "Mandarin",
      level: "C2"
    }, {
      language: "English",
      level: "C1"
    }, {
      language: "Malay",
      level: "B1"
    }]
  }, {
    id: 7,
    name: "Olivia Martinez",
    role: "B-Hostess",
    experience: "7 years",
    location: "Monaco",
    availability: "Available Now",
    skills: ["VIP Service", "Wine Knowledge", "Organization"],
    avatar: "/lovable-uploads/945c6074-4eb4-4427-b3b8-ff5b3ffdec47.png",
    highestLicense: "Silver Service Certificate",
    crewId: "BHT-2023-056",
    languages: [{
      language: "French",
      level: "C2"
    }, {
      language: "English",
      level: "C1"
    }, {
      language: "Italian",
      level: "B2"
    }, {
      language: "Russian",
      level: "A2"
    }]
  }],
  "b-deckhand": [{
    id: 5,
    name: "James Wilson",
    role: "B-Deckhand",
    experience: "3 years",
    location: "Caribbean",
    availability: "Available Now",
    skills: ["Maintenance", "Water Sports", "Safety"],
    avatar: "/lovable-uploads/1781bc44-f270-4906-b04b-bc00186d1d7d.png",
    highestLicense: "STCW Basic Safety",
    crewId: "BDH-2023-018",
    languages: [{
      language: "English",
      level: "C1"
    }, {
      language: "Spanish",
      level: "B1"
    }]
  }, {
    id: 8,
    name: "Alex Johnson",
    role: "B-Deckhand",
    experience: "4 years",
    location: "Greece",
    availability: "From May 2023",
    skills: ["Sailing", "Fishing", "Equipment Handling"],
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3",
    highestLicense: "Powerboat Level 2",
    crewId: "BDH-2023-074",
    languages: [{
      language: "English",
      level: "C2"
    }, {
      language: "Greek",
      level: "B1"
    }]
  }]
};

const CrewProfiles = () => {
  const [activeTab, setActiveTab] = useState("b-skipper");
  const isMobile = useIsMobile();
  
  return <section id="crew-profiles" className="py-12 md:py-20 bg-pattern bg-slate-50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-8 md:mb-16">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-ocean-100 text-ocean-800 text-sm font-medium mb-3 md:mb-4">
            Professional Crew
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-navy-900 mb-3 md:mb-5">
            Meet our qualified maritime professionals
          </h2>
          <p className="text-base md:text-lg text-gray-600">
            Connect with experienced crew members ready to join your vessel for your next journey.
          </p>
        </div>

        <Tabs defaultValue="b-skipper" className="max-w-6xl mx-auto">
          <div className="flex justify-center mb-8 md:mb-10 overflow-x-auto pb-2">
            <TabsList className="bg-gray-100 p-1 rounded-xl">
              <TabsTrigger value="b-skipper" onClick={() => setActiveTab("b-skipper")} className={`px-3 md:px-6 py-1.5 md:py-2 text-xs md:text-sm rounded-lg ${activeTab === "b-skipper" ? "bg-white text-ocean-700" : "text-gray-600"}`}>
                B-Skippers
              </TabsTrigger>
              <TabsTrigger value="b-hostess" onClick={() => setActiveTab("b-hostess")} className={`px-3 md:px-6 py-1.5 md:py-2 text-xs md:text-sm rounded-lg ${activeTab === "b-hostess" ? "bg-white text-ocean-700" : "text-gray-600"}`}>
                B-Hostess
              </TabsTrigger>
              <TabsTrigger value="b-deckhand" onClick={() => setActiveTab("b-deckhand")} className={`px-3 md:px-6 py-1.5 md:py-2 text-xs md:text-sm rounded-lg ${activeTab === "b-deckhand" ? "bg-white text-ocean-700" : "text-gray-600"}`}>
                B-Deckhand
              </TabsTrigger>
              <TabsTrigger value="b-chef" onClick={() => setActiveTab("b-chef")} className={`px-3 md:px-6 py-1.5 md:py-2 text-xs md:text-sm rounded-lg ${activeTab === "b-chef" ? "bg-white text-ocean-700" : "text-gray-600"}`}>
                B-Chef
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="b-skipper" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 max-w-3xl mx-auto">
              {crewData["b-skipper"].map(crew => <CrewCard key={crew.id} crew={crew} fromHomePage={true} />)}
            </div>
          </TabsContent>

          <TabsContent value="b-hostess" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 max-w-3xl mx-auto">
              {crewData["b-hostess"].map(crew => <CrewCard key={crew.id} crew={crew} fromHomePage={true} />)}
            </div>
          </TabsContent>

          <TabsContent value="b-deckhand" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 max-w-3xl mx-auto">
              {crewData["b-deckhand"].map(crew => <CrewCard key={crew.id} crew={crew} fromHomePage={true} />)}
            </div>
          </TabsContent>

          <TabsContent value="b-chef" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 max-w-3xl mx-auto">
              {crewData["b-chef"].map(crew => <CrewCard key={crew.id} crew={crew} fromHomePage={true} />)}
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-center mt-8 md:mt-12">
          <Link to="/login">
            <Button className="bg-[#2E5A88] hover:bg-[#254a70] px-6 md:px-8 py-2 md:py-2.5 text-sm md:text-base rounded-xl">
              Browse All Crew
            </Button>
          </Link>
        </div>
      </div>
    </section>;
};
export default CrewProfiles;
