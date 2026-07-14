import { Link, useNavigate } from "react-router-dom";
import StepIndicator from "@/components/profile-setup/StepIndicator";
import { ChevronLeft } from "lucide-react";

interface ProfileSetupContainerProps {
  title: string;
  subtitle: string;
  steps: string[];
  currentStep: number;
  setCurrentStep: (step: number) => void;
  handleSubmit: (e: React.FormEvent) => void;
  isFromRegistration?: boolean;
  returnPath: string;
  returnLabel: string;
  children: React.ReactNode;
  isCurrentStepValid?: boolean;
}

const ProfileSetupContainer = ({
  title,
  subtitle,
  steps,
  currentStep,
  setCurrentStep,
  handleSubmit,
  isFromRegistration = false,
  returnPath,
  returnLabel,
  children,
  isCurrentStepValid = false,
}: ProfileSetupContainerProps) => {
  const navigate = useNavigate();

  const handleBackFromFirstStep = () => {
    navigate(returnPath);
  };

  return (
    <div
      className="min-h-screen py-8 md:py-12 px-4"
      style={{ background: "#F5F9FF" }}
    >
      <div className="max-w-[920px] mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <Link
            to={returnPath}
            className="inline-flex items-center text-sm hover:opacity-80 mb-4"
            style={{ color: "#5D738A" }}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            {returnLabel}
          </Link>
          <h1
            style={{
              fontSize: "34px",
              fontWeight: 750,
              letterSpacing: "-0.03em",
              color: "#0B1F35",
              marginTop: "10px",
            }}
          >
            {title}
          </h1>
          <p
            style={{
              fontSize: "16px",
              fontWeight: 400,
              color: "#5D738A",
              lineHeight: 1.6,
              marginTop: "8px",
            }}
          >
            {subtitle}
          </p>
        </div>

        {/* Step Indicator */}
        <StepIndicator
          steps={steps}
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
          handleSubmit={handleSubmit}
          isCurrentStepValid={isCurrentStepValid}
          onBackFromFirstStep={handleBackFromFirstStep}
        />

        {/* Form Card */}
        <div
          style={{
            background: "#FFFFFF",
            border: "none",
            borderRadius: "18px",
            boxShadow: "0px 28px 70px rgba(11,31,53,0.10)",
            padding: "36px",
          }}
        >
          <form onSubmit={(e) => handleSubmit(e)}>{children}</form>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetupContainer;
