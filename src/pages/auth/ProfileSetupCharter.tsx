import ProfileSetupContainer from "@/components/profile-setup/ProfileSetupContainer";
import CharterBasicInfoStep from "@/components/profile-setup/charter/CharterBasicInfoStep";
import CharterProfileReviewStep from "@/components/profile-setup/charter/CharterProfileReviewStep";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const ProfileSetupCharter = () => {
  const { updateProfile, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isFromRegistration = searchParams.get("from") === "register";

  const [currentStep, setCurrentStep] = useState(0);
  const [isCurrentStepValid, setIsCurrentStepValid] = useState(false);

  // Charter-specific form state
  const [oib, setOib] = useState("");
  const [contactNumbers, setContactNumbers] = useState<string[]>([""]);
  const [headquarters, setHeadquarters] = useState("");
  const [homeMarina, setHomeMarina] = useState("");
  const [otherMarinas, setOtherMarinas] = useState("");
  const [fleetSize, setFleetSize] = useState("");
  const [companyLogo, setCompanyLogo] = useState<File | string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const steps = ["Company Information", "Review"];

  // Determine return path and label based on how user accessed the form
  const getReturnPathAndLabel = () => {
    if (isFromRegistration) {
      return {
        returnPath: "/register",
        returnLabel: "Back to registration",
      };
    } else {
      return {
        returnPath: "/profile",
        returnLabel: "Back to Profile",
      };
    }
  };

  const { returnPath, returnLabel } = getReturnPathAndLabel();

  // Fetch existing charter data when component mounts
  useEffect(() => {
    const fetchCharterData = async () => {
      if (!user?.id) return;

      try {
        setIsLoading(true);

        // Fetch charter info from the database
        // Use type assertion since charter_info table is not in the types yet
        let data = user;

        if (data) {
          // Use type assertion to access the data properties
          const charterData = data as any;

          if (charterData.documents) {
            const saved_companyLogo = charterData.documents.find(
              (doc: any) => doc.type === "profile_photo"
            );
            if (saved_companyLogo) {
              setCompanyLogo(saved_companyLogo.url);
            }
          }

          // Populate form fields with existing data
          setOib(charterData.oib || "");

          // Convert contact numbers array to comma-separated string
          if (
            charterData.phone_numbers &&
            Array.isArray(charterData.phone_numbers) &&
            charterData.phone_numbers.length > 0
          ) {
            setContactNumbers(charterData.phone_numbers);
          }

          setHeadquarters(charterData.headquarters || "");
          setHomeMarina(charterData.home_marina || "");

          // Convert other marinas array to newline-separated string
          if (
            charterData.other_marinas &&
            Array.isArray(charterData.other_marinas)
          ) {
            setOtherMarinas(charterData.other_marinas.join("\n"));
          }

          // Convert number to string for the input field
          if (charterData.fleet_size) {
            setFleetSize(String(charterData.fleet_size));
          }
        }
      } catch (err) {
        console.error("Failed to fetch charter data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCharterData();
  }, [user?.id]);

  // Validate current step
  useEffect(() => {
    if (currentStep === 0) {
      // Required fields for step 0
      const requiredFields = [oib, headquarters, homeMarina];
      const hasRequiredFields = requiredFields.every(
        (field) => field.trim() !== ""
      );
      const hasAtLeastOnePhone = contactNumbers.some((n) => n.trim() !== "");
      setIsCurrentStepValid(hasRequiredFields && hasAtLeastOnePhone && companyLogo !== null);
    } else if (currentStep === 1) {
      // Review step - all required fields must be filled
      const requiredFields = [oib, headquarters, homeMarina];
      const hasRequiredFields = requiredFields.every(
        (field) => field.trim() !== ""
      );
      const hasAtLeastOnePhone = contactNumbers.some((n) => n.trim() !== "");
      setIsCurrentStepValid(hasRequiredFields && hasAtLeastOnePhone && companyLogo !== null);
    }
  }, [
    currentStep,
    oib,
    contactNumbers,
    headquarters,
    homeMarina,
    otherMarinas,
    companyLogo,
  ]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    // If not on final step, go to next step
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      return;
    }

    // Final submission
    try {
      if (!user?.id) throw new Error("No user ID found");

      const documents = [];
      if (companyLogo && companyLogo instanceof File) {
        documents.push({ file: companyLogo, type: "profile_photo", name: companyLogo.name });
      }
      // Prepare charter data
      const charterData = {
        id: user.id,
        company_name: user.name,
        oib,
        phone_numbers: contactNumbers.map((num) => num.trim()).filter((num) => num !== ""),
        headquarters,
        home_marina: homeMarina,
        other_marinas: otherMarinas
          ? // Split by both commas and newlines, then filter out empty entries
          otherMarinas
            .split(/[,\n\r]+/) // Split by commas or any type of newline
            .map((marina) => marina.trim())
            .filter((marina) => marina !== "")
          : null,
        fleet_size: fleetSize ? parseInt(fleetSize) : null,
        documents,
      };

      // navigate first so the save happens in the background
      navigate("/profile");

      await updateProfile(charterData);

      toast.success("Charter profile setup complete!");
      // navigate("/verification-pending");
    } catch (error) {
      toast.error("Failed to complete profile setup");
      console.error(error);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <CharterBasicInfoStep
            oib={oib}
            setOib={setOib}
            contactNumbers={contactNumbers}
            setContactNumbers={setContactNumbers}
            headquarters={headquarters}
            setHeadquarters={setHeadquarters}
            homeMarina={homeMarina}
            setHomeMarina={setHomeMarina}
            otherMarinas={otherMarinas}
            setOtherMarinas={setOtherMarinas}
            fleetSize={fleetSize}
            setFleetSize={setFleetSize}
            companyLogo={companyLogo}
            setCompanyLogo={setCompanyLogo}
          />
        );
      case 1:
        return (
          <CharterProfileReviewStep
            companyName={user?.name || ""}
            email={user?.email || ""}
            oib={oib}
            contactNumbers={contactNumbers}
            headquarters={headquarters}
            homeMarina={homeMarina}
            otherMarinas={otherMarinas}
            fleetSize={fleetSize}
            onSubmit={handleSubmit}
          />
        );
      default:
        return null;
    }
  };

  return (
    <ProfileSetupContainer
      title="Charter Profile Setup"
      subtitle="Complete your charter company profile to get started"
      steps={steps}
      currentStep={currentStep}
      setCurrentStep={setCurrentStep}
      handleSubmit={handleSubmit}
      isFromRegistration={isFromRegistration}
      returnPath={returnPath}
      returnLabel={returnLabel}
      isCurrentStepValid={isCurrentStepValid}
    >
      {renderStep()}
    </ProfileSetupContainer>
  );
};

export default ProfileSetupCharter;
