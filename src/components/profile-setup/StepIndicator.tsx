import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { toast } from "sonner";

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
  setCurrentStep: (step: number) => void;
  handleSubmit: (e: React.FormEvent) => void;
  isCurrentStepValid?: boolean;
  validateCurrentStep?: () => boolean;
  onBackFromFirstStep?: () => void;
}

const StepIndicator = ({
  steps,
  currentStep,
  setCurrentStep,
  handleSubmit,
  isCurrentStepValid = false,
  validateCurrentStep,
  onBackFromFirstStep,
}: StepIndicatorProps) => {
  const nextStep = () => {
    const isValid = validateCurrentStep
      ? validateCurrentStep()
      : isCurrentStepValid;

    if (currentStep < steps.length - 1 && isValid) {
      setCurrentStep(currentStep + 1);
    } else if (!isValid) {
      toast.error("Please complete all required fields before proceeding");
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else if (onBackFromFirstStep) {
      onBackFromFirstStep();
    }
  };

  return (
    <>
      {/* Progress Bar */}
      <div className="mb-8">
        <div
          className="overflow-hidden mb-6"
          style={{
            height: "6px",
            borderRadius: "999px",
            background: "rgba(11,31,53,0.10)",
          }}
        >
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${((currentStep + 1) / steps.length) * 100}%`,
              background: "linear-gradient(90deg, #1E4F7A 0%, #2D6CA3 100%)",
              borderRadius: "999px",
            }}
          />
        </div>

        {/* Step Circles */}
        <div className="flex justify-between">
          {steps.map((step, index) => {
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;
            const isClickable = index <= currentStep || (index === currentStep + 1 && (validateCurrentStep ? validateCurrentStep() : isCurrentStepValid));

            return (
              <button
                key={step}
                className="flex flex-col items-center"
                onClick={() => {
                  const isValid = validateCurrentStep ? validateCurrentStep() : isCurrentStepValid;
                  if (index <= currentStep) {
                    setCurrentStep(index);
                  } else if (index === currentStep + 1 && isValid) {
                    setCurrentStep(index);
                  } else if (!isValid) {
                    toast.error("Please complete all required fields before proceeding");
                  }
                }}
                disabled={!isClickable}
                aria-label={`Go to ${step} step`}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold mb-2 transition-all duration-200"
                  style={
                    isActive || isCompleted
                      ? {
                          background: "#1E4F7A",
                          color: "#FFFFFF",
                          boxShadow: "0px 8px 18px rgba(30,79,122,0.18)",
                        }
                      : {
                          background: "rgba(11,31,53,0.06)",
                          color: "rgba(11,31,53,0.45)",
                          border: "1px solid rgba(11,31,53,0.10)",
                        }
                  }
                >
                  {isCompleted ? <Check className="h-5 w-5" /> : index + 1}
                </div>
                <span
                  className="text-sm transition-colors duration-200"
                  style={{
                    fontWeight: 600,
                    color: isActive || isCompleted ? "#0B1F35" : "rgba(11,31,53,0.45)",
                  }}
                >
                  {step}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-10 pt-6" style={{ borderTop: "1px solid #EEF3FA" }}>
        <button
          type="button"
          onClick={prevStep}
          disabled={currentStep === 0 && !onBackFromFirstStep}
          className="flex items-center gap-2 transition-all duration-150 disabled:opacity-40"
          style={{
            background: "transparent",
            color: "#1E4F7A",
            border: "1px solid rgba(30,79,122,0.35)",
            borderRadius: "12px",
            padding: "10px 18px",
            fontSize: "14px",
            fontWeight: 650,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(45,108,163,0.08)";
            e.currentTarget.style.borderColor = "rgba(30,79,122,0.55)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = "rgba(30,79,122,0.35)";
          }}
          aria-label="Go back to previous step"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>

        {currentStep < steps.length - 1 && (
          <button
            type="button"
            onClick={nextStep}
            disabled={!(validateCurrentStep ? validateCurrentStep() : isCurrentStepValid)}
            className="flex items-center gap-2 transition-all duration-150 disabled:opacity-40"
            style={{
              background: "linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "12px",
              padding: "10px 18px",
              fontSize: "14px",
              fontWeight: 650,
              boxShadow: "0px 12px 26px rgba(30,79,122,0.18)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.filter = "brightness(1.05)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.filter = "none";
              e.currentTarget.style.transform = "none";
            }}
            aria-label="Go to next step"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </>
  );
};

export default StepIndicator;
