// @ts-nocheck

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ConfirmedBookingsTab } from '@/components/bookings/ConfirmedBookingsTab';
import { IncomingRequestsTab } from '@/components/bookings/IncomingRequestsTab';
import { RequestedBookingsTab } from '@/components/bookings/RequestedBookingsTab';
import { DeclinedRequestsList } from '@/components/bookings/DeclinedRequestsList';
import { useBookings } from '@/hooks/useBookings';
import { toast } from "sonner";

const BookingRequests = () => {
  const [activeTab, setActiveTab] = useState<string>("incoming");
  const {
    incomingRequests,
    outgoingRequests,
    confirmedBookings,
    declinedRequests,
    loading,
    error,
    acceptBookingRequest,
    declineBookingRequest,
  } = useBookings();

  const handleAcceptBooking = async (bookingId: string) => {
    try {
      await acceptBookingRequest(bookingId);
      toast.success("Booking request accepted successfully!");
    } catch (error) {
      console.error("Error accepting booking:", error);
      toast.error("Failed to accept booking request. Please try again.");
    }
  };

  const handleDeclineBooking = async (bookingId: string, reason: string) => {
    try {
      await declineBookingRequest(bookingId, reason);
      toast.success("Booking request declined.");
    } catch (error) {
      console.error("Error declining booking:", error);
      toast.error("Failed to decline booking request. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-ocean-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <div className="text-red-500">Error loading booking data. Please try again later.</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Booking Requests</h1>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-4 mb-8">
          <TabsTrigger value="incoming">
            Incoming Requests
            {incomingRequests.length > 0 && (
              <span className="ml-2 bg-ocean-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {incomingRequests.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="outgoing">
            Requested Bookings
            {outgoingRequests.length > 0 && (
              <span className="ml-2 bg-ocean-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {outgoingRequests.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="confirmed">
            Confirmed Bookings
            {confirmedBookings.length > 0 && (
              <span className="ml-2 bg-ocean-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {confirmedBookings.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="declined">
            Declined Requests
            {declinedRequests.length > 0 && (
              <span className="ml-2 bg-ocean-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {declinedRequests.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="incoming">
          <IncomingRequestsTab 
            requests={incomingRequests} 
            onAccept={handleAcceptBooking}
            onDecline={handleDeclineBooking}
          />
        </TabsContent>
        
        <TabsContent value="outgoing">
          <RequestedBookingsTab requests={outgoingRequests} />
        </TabsContent>
        
        <TabsContent value="confirmed">
          <ConfirmedBookingsTab bookings={confirmedBookings} />
        </TabsContent>
        
        <TabsContent value="declined">
          <DeclinedRequestsList requests={declinedRequests} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BookingRequests;
