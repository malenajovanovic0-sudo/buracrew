
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import JobCard from "@/components/common/JobCard";

// Sample job data
const jobsData = {
  skipper: [
    {
      id: 1,
      title: "Yacht Captain",
      company: "Mediterranean Cruises",
      location: "Monaco",
      type: "Full-time",
      salary: "$85,000 - $120,000",
      date: "2 days ago",
      logo: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=2069&auto=format&fit=crop&ixlib=rb-4.0.3"
    },
    {
      id: 2,
      title: "Motor Yacht Skipper",
      company: "Oceanic Ventures",
      location: "Miami, FL",
      type: "Contract",
      salary: "$1,500 - $2,200/week",
      date: "5 days ago",
      logo: "https://images.unsplash.com/photo-1577724513556-7eb982494ebb?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.0.3"
    },
    {
      id: 3,
      title: "Charter Boat Captain",
      company: "Sunset Sailing Co",
      location: "Bahamas",
      type: "Seasonal",
      salary: "$6,000 - $8,000/month",
      date: "1 week ago",
      logo: "https://images.unsplash.com/photo-1588666309990-d68f08e3d4a6?q=80&w=2069&auto=format&fit=crop&ixlib=rb-4.0.3"
    },
  ],
  crew: [
    {
      id: 4,
      title: "First Mate",
      company: "Royal Caribbean",
      location: "Various Locations",
      type: "Full-time",
      salary: "$65,000 - $85,000",
      date: "3 days ago",
      logo: "https://images.unsplash.com/photo-1593351415075-3bac9f45c877?q=80&w=2069&auto=format&fit=crop&ixlib=rb-4.0.3"
    },
    {
      id: 5,
      title: "Deckhand",
      company: "Luxury Yacht Services",
      location: "French Riviera",
      type: "Seasonal",
      salary: "$3,500 - $4,500/month",
      date: "1 day ago",
      logo: "https://images.unsplash.com/photo-1531845419477-6a3cbfb85122?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.0.3"
    },
    {
      id: 6,
      title: "Marine Steward/ess",
      company: "Elite Yacht Management",
      location: "Caribbean",
      type: "Contract",
      salary: "$4,000 - $5,000/month",
      date: "4 days ago",
      logo: "https://images.unsplash.com/photo-1558349699-f8878838c537?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3"
    },
  ],
  support: [
    {
      id: 7,
      title: "Marine Engineer",
      company: "Global Marine Group",
      location: "Singapore",
      type: "Full-time",
      salary: "$70,000 - $90,000",
      date: "6 days ago",
      logo: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3"
    },
    {
      id: 8,
      title: "Maritime Chef",
      company: "Blue Water Charters",
      location: "Mediterranean",
      type: "Seasonal",
      salary: "$5,000 - $6,500/month",
      date: "2 weeks ago",
      logo: "https://images.unsplash.com/photo-1482275548304-a58859dc31b7?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3"
    },
    {
      id: 9,
      title: "Navigation Officer",
      company: "Atlantic Shipping Co",
      location: "Rotterdam",
      type: "Full-time",
      salary: "$60,000 - $75,000",
      date: "3 days ago",
      logo: "https://images.unsplash.com/photo-1580716803858-1e0a5ec8a8a6?q=80&w=2069&auto=format&fit=crop&ixlib=rb-4.0.3"
    },
  ]
};

const FeaturedJobs = () => {
  const [activeTab, setActiveTab] = useState("skipper");

  return (
    <section className="py-20 bg-white" id="featured-jobs">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-ocean-100 text-ocean-800 text-sm font-medium mb-4">
            Featured Opportunities
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-5">
            Discover the best maritime jobs
          </h2>
          <p className="text-lg text-gray-600">
            Browse through our selection of high-quality maritime positions from top employers and vessel owners worldwide.
          </p>
        </div>

        <Tabs defaultValue="skipper" className="max-w-5xl mx-auto">
          <div className="flex justify-center mb-10">
            <TabsList className="bg-gray-100 p-1">
              <TabsTrigger 
                value="skipper" 
                onClick={() => setActiveTab("skipper")}
                className={`px-6 py-2 ${activeTab === "skipper" ? "bg-white text-ocean-700" : "text-gray-600"}`}
              >
                Skipper Jobs
              </TabsTrigger>
              <TabsTrigger 
                value="crew" 
                onClick={() => setActiveTab("crew")}
                className={`px-6 py-2 ${activeTab === "crew" ? "bg-white text-ocean-700" : "text-gray-600"}`}
              >
                Crew Jobs
              </TabsTrigger>
              <TabsTrigger 
                value="support" 
                onClick={() => setActiveTab("support")}
                className={`px-6 py-2 ${activeTab === "support" ? "bg-white text-ocean-700" : "text-gray-600"}`}
              >
                Support Roles
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="skipper" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobsData.skipper.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="crew" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobsData.crew.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="support" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobsData.support.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-center mt-12">
          <Button className="bg-ocean-600 hover:bg-ocean-700 px-8">
            View All Jobs
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedJobs;
