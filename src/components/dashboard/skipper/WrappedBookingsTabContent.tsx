
import TabContentWrapper from "./TabContentWrapper";
import BookingsTabContent from "./BookingsTabContent";

const WrappedBookingsTabContent = () => {
  return (
    <TabContentWrapper
      title="Your Bookings"
      description="View and manage all your booking requests"
    >
      <BookingsTabContent />
    </TabContentWrapper>
  );
};

export default WrappedBookingsTabContent;
