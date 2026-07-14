import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface NavigationButtonsProps {
  currentStep: number;
  totalSteps: number;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isCurrentStepValid?: boolean;
  validateCurrentStep?: () => boolean;
}

const NavigationButtons = ({
  currentStep,
  totalSteps,
  onPrevious,
  onNext,
  onSubmit,
  isCurrentStepValid = false,
  validateCurrentStep,
}: NavigationButtonsProps) => {
  const handleNext = () => {
    const isValid = validateCurrentStep
      ? validateCurrentStep()
      : isCurrentStepValid;

    if (currentStep < totalSteps - 1 && isValid) {
      onNext();
    } else if (!isValid) {
      toast.error("Please complete all required fields before proceeding");
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      onPrevious();
    }
  };

  const isLastStep = currentStep === totalSteps - 1;

  return (
    <div className="flex justify-between mt-10 pt-6 border-t border-gray-200">
      <Button
        type="button"
        variant="outline"
        onClick={handlePrevious}
        disabled={currentStep === 0}
        className="flex items-center gap-1 md:gap-2 h-12 md:h-14 px-3 md:px-6 text-base md:text-lg rounded-xl"
        aria-label="Go back to previous step"
      >
        <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
        Back
      </Button>

      {isLastStep ? (
        <Button
          type="submit"
          onClick={onSubmit}
          disabled={
            !(validateCurrentStep ? validateCurrentStep() : isCurrentStepValid)
          }
          className="flex items-center gap-1 md:gap-2 h-12 md:h-14 px-3 md:px-6 text-base md:text-lg rounded-xl bg-ocean-600 hover:bg-ocean-700"
          aria-label="Submit profile"
        >
          Submit Profile
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={handleNext}
          disabled={
            !(validateCurrentStep ? validateCurrentStep() : isCurrentStepValid)
          }
          className="flex items-center gap-1 md:gap-2 h-12 md:h-14 px-3 md:px-6 text-base md:text-lg rounded-xl"
          aria-label="Go to next step"
        >
          Next
          <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
        </Button>
      )}
    </div>
  );
};

export default NavigationButtons;
