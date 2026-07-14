import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import DashboardStats from "./DashboardStats";
import ActiveBookingsCard from "./ActiveBookingsCard";
import RecentMessagesCard from "./RecentMessagesCard";
import QuickActionsCard from "./QuickActionsCard";
import CrewSearchForm from "./CrewSearchForm";
import BookingsList from "./BookingsList";
import MessageList from "./MessageList";

const DashboardTabs = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get tab from URL or default to overview
  const getTabFromUrl = () => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('tab') || 'overview';
  };
  
  const [activeTab, setActiveTab] = useState(getTabFromUrl());
  
  // Update URL when tab changes
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    navigate(`/dashboard/charter?tab=${value}`, { replace: true });
  };
  
  // Update active tab when URL changes
  useEffect(() => {
    setActiveTab(getTabFromUrl());
  }, [location.search]);

  return (
    <Tabs 
      value={activeTab} 
      onValueChange={handleTabChange}
      className="animate-fade-in-up"
    >
      <TabsList className="mb-2">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="search">Find Crew</TabsTrigger>
        <TabsTrigger value="bookings">Bookings</TabsTrigger>
        <TabsTrigger value="messages">Messages</TabsTrigger>
      </TabsList>
      
      <TabsContent value="overview" className="space-y-6">
        <DashboardStats />
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <ActiveBookingsCard />
          <RecentMessagesCard />
        </div>
        
        <QuickActionsCard />
      </TabsContent>
      
      <TabsContent value="search">
        <Card>
          <CardHeader>
            <CardTitle>Find Qualified Crew</CardTitle>
            <CardDescription>
              Search for available skippers and other crew members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CrewSearchForm />
          </CardContent>
        </Card>
      </TabsContent>
      
      <TabsContent value="bookings">
        <Card>
          <CardHeader>
            <CardTitle>Your Bookings</CardTitle>
            <CardDescription>
              View and manage all your crew bookings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BookingsList isCharter={true} />
          </CardContent>
        </Card>
      </TabsContent>
      
      <TabsContent value="messages">
        <Card>
          <CardHeader>
            <CardTitle>Messages</CardTitle>
            <CardDescription>
              View and respond to messages from crew
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MessageList isCharter={true} />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
};

export default DashboardTabs;
