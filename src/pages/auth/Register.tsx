import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/contexts/AuthContext";
import { toast } from "sonner";
import CharterLearnMore from "@/components/auth/CharterLearnMore";
import CrewLearnMore from "@/components/auth/CrewLearnMore";
import PageLayout from "@/components/auth/register/PageLayout";
import AccountSelection from "@/components/auth/register/AccountSelection";
import RegistrationForm from "@/components/auth/register/RegistrationForm";
import { INITIAL_FORM_STATE } from "@/components/auth/register/constants";

type RegisterStep =
  | "selection"
  | "registration"
  | "learnMoreCharter"
  | "learnMoreCrew";

const Register = () => {
  const [step, setStep] = useState<RegisterStep>("selection");
  const [email, setEmail] = useState(INITIAL_FORM_STATE.email);
  const [password, setPassword] = useState(INITIAL_FORM_STATE.password);
  const [confirmPassword, setConfirmPassword] = useState(
    INITIAL_FORM_STATE.confirmPassword
  );
  const [name, setName] = useState(INITIAL_FORM_STATE.name);
  const [role, setRole] = useState<UserRole>(INITIAL_FORM_STATE.role);
  const [referralCode, setReferralCode] = useState(
    INITIAL_FORM_STATE.referralCode
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState(INITIAL_FORM_STATE.phone ?? "");

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setStep("registration");
  };

  const handleLearnMore = (roleType: "charter" | "skipper") => {
    if (roleType === "charter") {
      setStep("learnMoreCharter");
    } else if (roleType === "skipper") {
      setStep("learnMoreCrew");
    }
  };

  const handleBackFromLearnMore = () => {
    setStep("selection");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }

    setIsSubmitting(true);

    try {
      await register(
        email,
        password,
        name,
        role,
        role === "skipper" ? phone : "",
        role === "skipper" ? referralCode || undefined : undefined
      );

      // Redirect to Page for confirming email
      navigate("/confirm-email");
    } catch (error) {
      console.error("Registration error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render different views based on the current step
  const renderStepContent = () => {
    switch (step) {
      case "learnMoreCharter":
        return <CharterLearnMore onBack={handleBackFromLearnMore} />;

      case "learnMoreCrew":
        return <CrewLearnMore onBack={handleBackFromLearnMore} />;

      case "selection":
        return (
          <AccountSelection
            onRoleSelect={handleRoleSelect}
            onLearnMore={handleLearnMore}
          />
        );

      case "registration":
        return (
          <RegistrationForm
            role={role}
            onSubmit={handleSubmit}
            onBackToSelection={() => setStep("selection")}
            name={name}
            setName={setName}
            email={email}
            setEmail={setEmail}
            phone={phone}
            setPhone={setPhone}
            password={password}
            setPassword={setPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            referralCode={referralCode}
            setReferralCode={setReferralCode}
            isSubmitting={isSubmitting}
          />
        );
    }
  };

  return <PageLayout>{renderStepContent()}</PageLayout>;
};

export default Register;
