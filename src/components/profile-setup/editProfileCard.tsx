import React, { useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { X, ChevronRight, ArrowLeft, Check } from "lucide-react";
import ProfessionalInfoSection from "@/components/profile-setup/skipper/ProfessionalInfoSection";
import BasicInfoSection from "@/components/profile-setup/skipper/BasicInfoSection";
import PersonalInfoSection from "@/components/profile-setup/skipper/PersonalInfoSection";
import LicensesSection from "@/components/profile-setup/skipper/LicensesSection";
import AdditionalInfoSection from "@/components/profile-setup/skipper/AdditionalInfoSection";
import BusinessInfoSection from "@/components/profile-setup/skipper/BusinessInfoSection";
import { useAuth } from "@/contexts/AuthContext";

interface ProfileSection {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  completionBonus: string;
  component?: React.ComponentType<any>;
}

interface EditProfileCardProps {
  isOpen: boolean;
  onClose: () => void;
  completionPercentage: number;
}

// Color tokens
const C = {
  navy900: "#0B1F35",
  navy800: "#102A46",
  ocean700: "#1E4F7A",
  ocean600: "#2D6CA3",
  sky50: "#F5F9FF",
  sky100: "#ECF3FC",
  line200: "#D9E5F3",
  text900: "#0B1F35",
  text600: "#5D738A",
  white: "#FFFFFF",
};

// Completion checking functions
export const checkBasicInfoCompletion = (user: any): boolean => {
  if (!user) return false;
  return !!(
    user.city_of_birth?.trim() &&
    user.country_of_birth?.trim() &&
    user.passport_id_number?.trim() &&
    user.street_address?.trim() &&
    user.city?.trim() &&
    user.country_of_residence?.trim() &&
    user.phone_number?.trim() &&
    user.documents?.some((doc: any) => doc.type === "proof_of_id") &&
    user.documents?.some((doc: any) => doc.type === "proof_of_id_back")
  );
};

export const checkPersonalInfoCompletion = (user: any): boolean => {
  if (!user) return false;
  return !!(
    user.spoken_languages?.length > 0 &&
    user.education_level?.trim() &&
    user.preferences &&
    typeof user.preferences.is_smoker === "boolean" &&
    typeof user.preferences.allows_kids === "boolean" &&
    typeof user.preferences.allows_pets === "boolean" &&
    typeof user.preferences.lgbtq_friendly === "boolean" &&
    typeof user.preferences.has_visible_tattoos === "boolean" &&
    user.documents?.some((doc: any) => doc.type === "profile_photo")
  );
};

export const checkProfessionalInfoCompletion = (user: any): boolean => {
  if (!user) return false;
  const basicRequirements = !!(
    user.roles?.length > 0 &&
    user.work_locations?.length > 0 &&
    user.years_experience?.trim()
  );
  if (user.has_insurance) {
    return basicRequirements && !!user.insurance_expiry;
  }
  return basicRequirements;
};

export const checkLicensesCompletion = (user: any): boolean => {
  if (!user) return false;
  const hasSkipperLicense = user.skipper_license?.trim();
  const hasLicenseFile = user.documents?.some((doc: any) => doc.type === "license");
  const licenseRequirementMet =
    !hasSkipperLicense ||
    hasSkipperLicense === "N/A" ||
    (hasSkipperLicense !== "N/A" && hasLicenseFile);
  return !!(
    hasSkipperLicense &&
    user.vessel_experience?.length > 0 &&
    typeof user.teaching_experience === "boolean" &&
    licenseRequirementMet
  );
};

export const checkAdditionalInfoCompletion = (user: any): boolean => {
  if (!user) return false;
  return !!(user.professional_bio?.trim());
};

export const checkBusinessInfoCompletion = (user: any): boolean => {
  if (!user) return false;
  return !!(
    user.company_name?.trim() ||
    user.tax_id?.trim() ||
    user.vat_percentage?.trim() ||
    user.iban?.trim() ||
    user.swift?.trim() ||
    user.bank_name?.trim()
  );
};

// Compact progress ring component
const ProgressRing: React.FC<{ percentage: number; completed: number; total: number }> = ({
  percentage,
  completed,
  total,
}) => {
  const r = 38;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - percentage / 100);

  return (
    <div
      style={{
        background: `linear-gradient(180deg, ${C.sky50} 0%, ${C.white} 100%)`,
        border: `1px solid ${C.line200}`,
        borderRadius: "16px",
        padding: "20px 28px",
        boxShadow: "0px 10px 30px rgba(11, 31, 53, 0.08)",
        display: "flex",
        alignItems: "center",
        gap: "20px",
        marginBottom: "24px",
      }}
    >
      <div style={{ position: "relative", width: 88, height: 88, flexShrink: 0 }}>
        <svg width="88" height="88" viewBox="0 0 88 88" style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx="44" cy="44" r={r}
            stroke="rgba(16, 42, 70, 0.12)"
            strokeWidth="6"
            fill="none"
          />
          <circle
            cx="44" cy="44" r={r}
            stroke={C.ocean600}
            strokeWidth="6"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 800ms ease-out" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
          }}
        >
          <span style={{ color: C.text900, fontSize: "20px", fontWeight: 700, lineHeight: 1 }}>
            {percentage}%
          </span>
        </div>
      </div>
      <div>
        <div style={{ color: C.text900, fontWeight: 650, fontSize: "16px", marginBottom: "4px" }}>
          {percentage === 100 ? "Profile complete!" : "Profile in progress"}
        </div>
        <div style={{ color: C.text600, fontSize: "14px" }}>
          {completed} of {total} sections completed
        </div>
        {percentage < 100 && (
          <div style={{ color: C.text600, fontSize: "13px", marginTop: "4px" }}>
            Complete all sections to unlock full visibility.
          </div>
        )}
      </div>
    </div>
  );
};

// Section card component
const SectionCard: React.FC<{
  section: ProfileSection;
  onClick: () => void;
}> = ({ section, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const baseStyle: React.CSSProperties = {
    background: section.completed
      ? "linear-gradient(180deg, #F7FBFF 0%, #FFFFFF 100%)"
      : C.white,
    border: `1px solid ${section.completed ? "rgba(45,108,163,0.35)" : C.line200}`,
    borderLeft: section.completed
      ? "2px solid rgba(45,108,163,0.55)"
      : `1px solid ${C.line200}`,
    borderRadius: "14px",
    padding: "16px 18px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    transition: "transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease",
    transform: pressed
      ? "translateY(0px)"
      : hovered
      ? "translateY(-2px)"
      : "translateY(0px)",
    boxShadow: pressed
      ? "0px 10px 22px rgba(11, 31, 53, 0.10)"
      : hovered
      ? "0px 14px 34px rgba(11, 31, 53, 0.10)"
      : "none",
    ...(hovered && !section.completed
      ? { borderColor: "rgba(45, 108, 163, 0.55)" }
      : {}),
  };

  return (
    <div
      style={baseStyle}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setPressed(false); }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        {/* Status icon */}
        {section.completed ? (
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: "50%",
              backgroundColor: C.ocean700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transform: "scale(1)",
              transition: "transform 120ms ease-out",
            }}
          >
            <Check size={11} color="#FFFFFF" strokeWidth={2.5} />
          </div>
        ) : (
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: "50%",
              border: "1.5px solid rgba(16,42,70,0.22)",
              flexShrink: 0,
            }}
          />
        )}

        {/* Text */}
        <div>
          <div style={{ color: C.text900, fontWeight: 600, fontSize: "14px", marginBottom: "2px" }}>
            {section.title}
          </div>
          <div style={{ color: C.text600, fontSize: "13px" }}>
            {section.completed ? "Completed" : section.description}
          </div>
        </div>
      </div>

      {/* Right side */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
        {!section.completed && section.completionBonus && (
          <span style={{ color: C.ocean700, fontSize: "13px", fontWeight: 650 }}>
            {section.completionBonus}
          </span>
        )}
        <ChevronRight size={16} style={{ color: "rgba(11,31,53,0.45)" }} />
      </div>
    </div>
  );
};

const EditProfileCard: React.FC<EditProfileCardProps> = ({
  isOpen,
  onClose,
  completionPercentage = 100,
}) => {
  const { user } = useAuth();
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [completionRefreshTrigger, setCompletionRefreshTrigger] = useState(0);

  const profileSections: ProfileSection[] = useMemo(
    () => [
      {
        id: "basic",
        title: "Basic Information",
        description: "Name, contact details, address & ID documents",
        completed: checkBasicInfoCompletion(user),
        completionBonus: "+20%",
        component: BasicInfoSection,
      },
      {
        id: "personal",
        title: "Personal Information & Preferences",
        description: "Languages, education, preferences & profile photo",
        completed: checkPersonalInfoCompletion(user),
        completionBonus: "+20%",
        component: PersonalInfoSection,
      },
      {
        id: "professional",
        title: "Professional Information",
        description: "Roles, experience, work locations & insurance",
        completed: checkProfessionalInfoCompletion(user),
        completionBonus: "+20%",
        component: ProfessionalInfoSection,
      },
      {
        id: "licenses",
        title: "Licenses & Certifications",
        description: "Skipper license, vessel experience & certifications",
        completed: checkLicensesCompletion(user),
        completionBonus: "+20%",
        component: LicensesSection,
      },
      {
        id: "additional",
        title: "Additional Information",
        description: "Professional bio, references & extra details",
        completed: checkAdditionalInfoCompletion(user),
        completionBonus: "+20%",
        component: AdditionalInfoSection,
      },
      {
        id: "business",
        title: "Business Information",
        description: "Company name, tax ID & banking details",
        completed: checkBusinessInfoCompletion(user),
        completionBonus: "Optional",
        component: BusinessInfoSection,
      },
    ],
    [user, completionRefreshTrigger]
  );

  const completedSections = profileSections.filter((s) => s.completed);
  const incompleteSections = profileSections.filter((s) => !s.completed);

  const actualCompletionPercentage = Math.round(
    (completedSections.length / profileSections.length) * 100
  );

  const selectedSectionData = profileSections.find((s) => s.id === selectedSection);

  const handleSectionSave = () => {
    setCompletionRefreshTrigger((prev) => prev + 1);
    setSelectedSection(null);
  };

  if (!isOpen) return null;

  const modalContent = (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        backgroundColor: "rgba(11, 31, 53, 0.55)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
    >
      <div
        style={{
          width: "min(90vw, 820px)",
          maxHeight: "90vh",
          background: C.white,
          border: "1px solid rgba(217, 229, 243, 0.9)",
          borderRadius: "16px",
          boxShadow: "0px 20px 60px rgba(11, 31, 53, 0.22)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          animation: "modalPop 200ms ease-out",
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            background: "linear-gradient(135deg, #0B1F35 0%, #102A46 55%, #123355 100%)",
            padding: "28px 32px",
            position: "relative",
            flexShrink: 0,
          }}
        >
          {selectedSection && (
            <button
              onClick={() => setSelectedSection(null)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "rgba(255,255,255,0.8)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginBottom: "12px",
                padding: 0,
                fontSize: "14px",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#FFFFFF")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.8)")}
            >
              <ArrowLeft size={16} />
              Back to sections
            </button>
          )}
          <h2
            style={{
              color: C.white,
              fontSize: "28px",
              fontWeight: 650,
              letterSpacing: "-0.02em",
              margin: 0,
              marginBottom: "6px",
            }}
          >
            {selectedSection ? selectedSectionData?.title : "Complete your profile"}
          </h2>
          {!selectedSection && (
            <p style={{ color: "rgba(255,255,255,0.78)", fontSize: "15px", margin: 0 }}>
              Crew with complete profiles are{" "}
              <span style={{ color: "#8CC7FF", fontWeight: 650 }}>4.5× more likely</span>{" "}
              to be hired by charter companies.
            </p>
          )}

          {/* Close button */}
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: "24px",
              right: "28px",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "rgba(255,255,255,0.75)",
              display: "flex",
              padding: "4px",
              borderRadius: "6px",
              transition: "color 150ms",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#FFFFFF")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.75)")}
          >
            <X size={20} />
          </button>
        </div>

        {/* ── Body ── */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            backgroundColor: C.sky50,
            padding: "28px 32px",
          }}
        >
          {selectedSection ? (
            <div
              style={{
                background: C.white,
                border: `1px solid ${C.line200}`,
                borderRadius: "14px",
                padding: "28px",
                boxShadow: "0px 4px 16px rgba(11, 31, 53, 0.05)",
              }}
            >
              {selectedSectionData?.component ? (
                <selectedSectionData.component onSave={handleSectionSave} />
              ) : (
                <p style={{ color: C.text600, textAlign: "center", padding: "32px 0" }}>
                  This section is coming soon.
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Progress ring */}
              <ProgressRing
                percentage={actualCompletionPercentage}
                completed={completedSections.length}
                total={profileSections.length}
              />

              {/* Section list heading */}
              <h3
                style={{
                  color: C.text900,
                  fontSize: "15px",
                  fontWeight: 600,
                  marginBottom: "14px",
                  marginTop: 0,
                }}
              >
                Profile Sections
              </h3>

              {/* Cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {incompleteSections.map((section) => (
                  <SectionCard
                    key={section.id}
                    section={section}
                    onClick={() => setSelectedSection(section.id)}
                  />
                ))}
                {completedSections.map((section) => (
                  <SectionCard
                    key={section.id}
                    section={section}
                    onClick={() => setSelectedSection(section.id)}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* ── Footer ── */}
        {!selectedSection && (
          <div
            style={{
              backgroundColor: C.sky50,
              padding: "20px 32px",
              borderTop: `1px solid ${C.line200}`,
              display: "flex",
              justifyContent: "flex-end",
              flexShrink: 0,
            }}
          >
            <button
              onClick={onClose}
              style={{
                background: `linear-gradient(135deg, ${C.ocean700} 0%, ${C.ocean600} 100%)`,
                color: C.white,
                border: "none",
                borderRadius: "12px",
                padding: "12px 22px",
                fontWeight: 650,
                fontSize: "15px",
                cursor: "pointer",
                boxShadow: "0px 12px 26px rgba(30,79,122,0.22)",
                transition: "transform 160ms ease, box-shadow 160ms ease, filter 160ms ease",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                el.style.filter = "brightness(1.07)";
                el.style.transform = "translateY(-1px)";
                el.style.boxShadow = "0px 16px 34px rgba(30,79,122,0.26)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget;
                el.style.filter = "brightness(1)";
                el.style.transform = "translateY(0px)";
                el.style.boxShadow = "0px 12px 26px rgba(30,79,122,0.22)";
              }}
              onMouseDown={(e) => {
                const el = e.currentTarget;
                el.style.transform = "translateY(0px)";
                el.style.boxShadow = "0px 10px 22px rgba(30,79,122,0.22)";
              }}
            >
              Close
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes modalPop {
          from { opacity: 0; transform: scale(0.98); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default EditProfileCard;
