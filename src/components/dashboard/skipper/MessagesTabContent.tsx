import { useEffect, useState } from "react";
import MessageList from "@/components/dashboard/MessageList";
import TabContentWrapper from "./TabContentWrapper";

const MessagesTabContent = () => {
  const [hasInsuranceOffer, setHasInsuranceOffer] = useState(false);

  useEffect(() => {
    // Check if there are any insurance messages
    const insuranceMessages = JSON.parse(
      sessionStorage.getItem("insuranceMessages") || "[]"
    );
    setHasInsuranceOffer(insuranceMessages.length > 0);
  }, []);

  return (
    <TabContentWrapper
      title="Messages"
      description={
        hasInsuranceOffer
          ? "You have an insurance offer waiting for your review"
          : "View and respond to messages from charters"
      }
      hideHeader={false}
    >
      {hasInsuranceOffer && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4 rounded shadow-sm">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-blue-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2h-1V9z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm leading-5 font-medium text-blue-800">
                BuraCrew has prepared an insurance offer based on your request
              </p>
              <p className="mt-1 text-sm leading-5 text-blue-700">
                Review the details and follow the instructions to activate your
                policy.
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="pt-4">
        <MessageList />
      </div>
    </TabContentWrapper>
  );
};

export default MessagesTabContent;
