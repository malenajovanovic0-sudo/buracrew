import ProfileActions from "@/components/dashboard/skipper/profile/ProfileActions";
import DashboardLayout from "@/components/layout/DashboardLayout";
import EditProfileCard from "@/components/profile-setup/editProfileCard";
import ProfilePDFLayout from "@/components/profile/ProfilePDFLayout";
import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  getProfilePhotoUrl,
  getSkipperLocation,
  getUploadedFiles,
} from "@/integrations/supabase/util/skipper";
import { getSubscriptionStatus } from "@/integrations/supabase/util/subscription";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  Anchor,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  CreditCard,
  FileCheck,
  FileText,
  Globe,
  GraduationCap,
  Landmark,
  Languages,
  Users2,
  Mail,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Receipt,
  Shield,
  Ship,
  Star,
  User
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Link, useNavigate } from "react-router-dom";

interface UserPreferences {
  is_smoker: boolean;
  allows_kids: boolean;
  allows_pets: boolean;
  lgbtq_friendly: boolean;
  has_visible_tattoos: boolean;
}

interface SkipperLocation {
  latitude: number;
  longitude: number;
  location_name: string;
  last_updated: string;
}

interface SavedUserData {
  email?: string;
  [key: string]: unknown;
}

const defaultPreferences: UserPreferences = {
  is_smoker: false,
  allows_kids: false,
  allows_pets: false,
  lgbtq_friendly: false,
  has_visible_tattoos: false,
};

// Calculate profile completion percentage
export const calculateProfileCompletion = (userDetails: any) => {
  let completedSections = 0;
  const totalSections = 5;

  // Check employment history (if has work experience or employment info)
  if (userDetails.work_experience && userDetails.work_experience.length > 0) {
    completedSections += 1;
  }

  // Check education (if has education info)
  if (userDetails.education && userDetails.education.length > 0) {
    completedSections += 1;
  }

  // Check video introduction (if has video)
  if (userDetails.video_introduction) {
    completedSections += 1;
  }

  // Check certifications (if has certifications)
  if (userDetails.certifications && userDetails.certifications.length > 0) {
    completedSections += 1;
  }

  // Check other experiences (if has additional info like bio, skills, etc.)
  if (
    userDetails.bio ||
    (userDetails.skills && userDetails.skills.length > 0)
  ) {
    completedSections += 1;
  }

  return Math.round((completedSections / totalSections) * 100);
};

const toArray = (v: unknown): string[] =>
  Array.isArray(v) ? v : typeof v === "string" ? v.split(",").map(s => s.trim()).filter(Boolean) : [];

const safeArray = (v: unknown): any[] => (Array.isArray(v) ? v : []);

const InfoField = ({ label, value, icon: Icon }: { label: string; value?: string | null; icon?: any }) => (
  <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
    {Icon && <Icon style={{ width: 18, height: 18, color: "#64748B", marginTop: 2, flexShrink: 0 }} />}
    <div>
      <div style={{ fontSize: 12, fontWeight: 500, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 15, fontWeight: 500, color: "#111827" }}>
        {value || "Not provided"}
      </div>
    </div>
  </div>
);

const SectionCard = ({ title, children, className = "", colSpan = 1 }: { title: string; children: React.ReactNode; className?: string; colSpan?: number }) => {
  const spanClass = colSpan === 3 ? "md:col-span-3" : colSpan === 2 ? "md:col-span-2" : "";
  return (
    <div
      className={`${spanClass} ${className}`}
      style={{
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: 14,
        boxShadow: "0 4px 14px rgba(0,0,0,0.04)",
      }}
    >
      <div className="p-4 sm:p-6">
        <h3 className="text-lg sm:text-xl" style={{ fontWeight: 600, color: "#0F172A", marginBottom: 16, letterSpacing: "-0.02em" }}>
          {title}
        </h3>
        {children}
      </div>
    </div>
  );
};

const TagPill = ({ children }: { children: React.ReactNode }) => (
  <span style={{
    background: "#EEF2F7",
    color: "#334155",
    borderRadius: 999,
    padding: "4px 10px",
    fontSize: 13,
    fontWeight: 500,
    display: "inline-block",
  }}>
    {children}
  </span>
);

const ProfilePage = () => {
  const isMobile = useIsMobile();
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const profileContentRef = useRef<HTMLDivElement>(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);
  const [isPhotoLoading, setIsPhotoLoading] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [skipperLocation, setSkipperLocation] = useState<SkipperLocation | null>(null);
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [savedUserData, setSavedUserData] = useState<SavedUserData | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  // Normalises fields that are comma seperated values (csv) strings or nulls
  const otherCerts = toArray(user?.other_certifications);
  const otherLicenses = toArray(user?.other_licenses);
  const vesselExp = safeArray(user?.vessel_experience);
  const [hasInsuranceFile, setHasInsuranceFile] = useState(false);

  // Check if user is a skipper or has skipper-related roles in their roles array
  const isSkipper = user?.role === "skipper";

  // Check if user is a charter
  const isCharter = user?.role === "charter";

  const [isPro, setIsPro] = useState(false);
  const [proLoading, setProLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setProLoading(true);
    getSubscriptionStatus(user.id).then((s) => {
      if (!cancelled) {
        setIsPro(s.isPro);
        setProLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [user?.id]);

  const navigate = useNavigate();

  useEffect(() => {
    const getSessionData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.email) setSessionEmail(session.user.email);
    };
    getSessionData();
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem("crewfinder_user");
    if (savedUser) setSavedUserData(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    if (!user?.id) {
      setProfilePhotoUrl(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setIsPhotoLoading(true);
      setPhotoError(null);
      try {
        // Try Storage-backed helper; returns string | null
        const url = await getProfilePhotoUrl(user.id);
        if (!cancelled) {
          setProfilePhotoUrl(url ?? null);
          // no console error if a new user hasn't set up their profile photo
        }
      } catch {
        // shows the placeholder profile until the user upload a profile photo
        if (!cancelled) {
          setProfilePhotoUrl(null);
          setPhotoError(null);
        }
      } finally {
        if (!cancelled) setIsPhotoLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  useEffect(() => {
    const loadSkipperLocation = async () => {
      if (user?.id && isSkipper) {
        setIsLocationLoading(true);
        try {
          const location = await getSkipperLocation(user.id);
          // setSkipperLocation(location);
        } catch (error) {
          console.error("Error loading skipper location:", error);
        } finally {
          setIsLocationLoading(false);
        }
      }
    };
    loadSkipperLocation();
  }, [user?.id, isSkipper]);

  useEffect(() => {
    const checkInsuranceFile = async () => {
      if (!user?.id || !isSkipper) {
        setHasInsuranceFile(false);
        return;
      }

      try {
        // Only count insurance if an insurance. file exists in storage
        const files = await getUploadedFiles(user.id);
        const found = files?.some((file: any) =>
          file.name.startsWith("insurance.")
        );
        setHasInsuranceFile(!!found);
      } catch (err) {
        console.error("Error checking insurance file:", err);
        setHasInsuranceFile(false);
      }
    };

    checkInsuranceFile();
  }, [user?.id, isSkipper]);

  if (isLoading) {
    return <DashboardLayout><div className="flex-1 p-8 pt-6"><p>Loading profile...</p></div></DashboardLayout>;
  }
  if (!user) {
    return <DashboardLayout><div className="flex-1 p-8 pt-6"><p>No user found. Please log in again.</p></div></DashboardLayout>;
  }

  const handleExportPDF = async () => {
    try {
      const container = document.createElement("div");
      container.style.position = "fixed";
      container.style.top = "-9999px";
      container.style.left = "-9999px";
      container.style.width = "1024px";
      container.style.minHeight = "1400px";
      container.style.background = "white";
      container.style.zIndex = "-1";
      container.style.fontFamily = "system-ui, -apple-system, sans-serif";
      const root = createRoot(container);
      root.render(
        <ProfilePDFLayout user={user} profilePhotoUrl={profilePhotoUrl} skipperLocation={skipperLocation} hasInsuranceFile={hasInsuranceFile} />
      );
      document.body.appendChild(container);
      await new Promise(resolve => setTimeout(resolve, 2000));
      const images = container.getElementsByTagName("img");
      await Promise.all(Array.from(images).map(img => img.complete ? Promise.resolve() : new Promise(resolve => { img.onload = resolve; img.onerror = resolve; })));
      await new Promise(resolve => setTimeout(resolve, 500));
      const canvas = await html2canvas(container, { scale: 1.5, useCORS: true, allowTaint: true, backgroundColor: "#ffffff", width: 1024, height: container.scrollHeight, windowWidth: 1024, windowHeight: container.scrollHeight, x: 0, y: 0 });
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const aspectRatio = canvasHeight / canvasWidth;
      const pdfWidth = 210;
      const pdfHeight = Math.min(297, pdfWidth * aspectRatio);
      const pdf = new jsPDF({ orientation: pdfHeight > pdfWidth ? "portrait" : "landscape", unit: "mm", format: [pdfWidth, pdfHeight] });
      const imgData = canvas.toDataURL("image/png", 0.95);
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${user.name}-profile.pdf`);
      root.unmount();
      document.body.removeChild(container);
      toast({ title: "Success", description: "Profile PDF exported successfully!" });
    } catch (error) {
      console.error("PDF export error:", error);
      toast({ title: "Error", description: "Failed to export PDF. Please try again.", variant: "destructive" });
    }
  };

  const preferences: UserPreferences = user.preferences
    ? {
        is_smoker: user.preferences.is_smoker !== undefined ? user.preferences.is_smoker : false,
        allows_kids: user.preferences.allows_kids !== undefined ? user.preferences.allows_kids : false,
        allows_pets: user.preferences.allows_pets !== undefined ? user.preferences.allows_pets : false,
        lgbtq_friendly: user.preferences.lgbtq_friendly !== undefined ? user.preferences.lgbtq_friendly : false,
        has_visible_tattoos: user.preferences.has_visible_tattoos !== undefined ? user.preferences.has_visible_tattoos : false,
      }
    : defaultPreferences;

  const displayName = user.name
    ?.split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

  const roleLabels = user.roles && user.roles.length > 0
    ? user.roles.map((r: string) => r.charAt(0).toUpperCase() + r.slice(1)).join(" · ")
    : user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "";

  // Shared photo box with optional Pro star badge
  const PhotoBox = ({ size }: { size: number }) => (
    <div style={{ position: "relative", flexShrink: 0 }}>
      <div style={{
        width: size, height: size, borderRadius: 18, overflow: "hidden",
        border: "3px solid rgba(255,255,255,0.18)",
        background: "rgba(255,255,255,0.08)",
        boxShadow: "0 6px 18px rgba(0,0,0,0.2)",
      }}>
        {isPhotoLoading ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white/40" />
          </div>
        ) : profilePhotoUrl ? (
          <img src={profilePhotoUrl} alt={user.name} className="w-full h-full object-cover"
            onError={() => { setProfilePhotoUrl(null); }} />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <User style={{ width: 36, height: 36, color: "rgba(255,255,255,0.5)" }} />
          </div>
        )}
      </div>
      {/* Gold star badge — only shown when pro */}
      {isSkipper && isPro && (
        <div style={{
          position: "absolute", bottom: 6, right: 6,
          width: 28, height: 28, borderRadius: "50%",
          background: "#C9A84C", border: "2px solid #0F2A44",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
        }}>
          <Star style={{ width: 13, height: 13, color: "#FFFFFF", fill: "#FFFFFF" }} />
        </div>
      )}
    </div>
  );

  // Shared Pro upsell banner shown inside the hero when not subscribed
  const ProUpsellBanner = ({ mobile = false }: { mobile?: boolean }) => (
    <Link to="/dashboard/settings" style={{ textDecoration: "none", width: mobile ? "100%" : undefined }}>
      <div style={{
        background: "rgba(255,255,255,0.07)", border: "1px solid rgba(201,168,76,0.4)",
        borderRadius: 14, padding: mobile ? "14px 16px" : "14px 20px",
        display: "flex", flexDirection: mobile ? "column" : "row",
        alignItems: mobile ? "flex-start" : "center",
        gap: mobile ? 8 : 14,
        cursor: "pointer", transition: "background 160ms ease",
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.12)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.07)"; }}
      >
        <span style={{
          display: "inline-block", background: "#C9A84C", color: "#FFFFFF",
          fontSize: 10, fontWeight: 800, letterSpacing: "0.1em",
          borderRadius: 20, padding: "3px 10px", flexShrink: 0,
        }}>PRO</span>
        <span style={{ fontSize: 14, fontWeight: 500, color: "rgba(255,255,255,0.9)", flex: 1 }}>
          <span style={{ fontWeight: 700 }}>Add a Pro badge to your profile</span>
          {" — "}Charters see Pro skippers first.
          {user.work_locations?.length > 0 ? ` Stand out in ${user.work_locations.slice(0, 2).join(" & ")}.` : ""}
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#C9A84C", flexShrink: 0 }}>Unlock Pro →</span>
      </div>
    </Link>
  );

  return (
    <DashboardLayout>
      <div className="container mx-auto py-4 md:py-6 px-4 md:px-6" style={{ display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Hero header */}
        <div
          style={{
            background: "#0F2A44",
            borderRadius: 16,
            padding: isMobile ? "28px 20px 24px 20px" : "32px 36px",
            color: "#FFFFFF",
            position: "relative",
            overflow: "hidden",
            marginBottom: isMobile ? 20 : 0,
          }}
        >
          {isMobile ? (
            /* Mobile layout */
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 10 }}>
              <div style={{ marginBottom: 20 }}>
                <PhotoBox size={120} />
              </div>

              <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.05, color: "#FFFFFF", textAlign: "center" }}>
                {displayName}
              </h1>

              {roleLabels && (
                <p style={{ fontSize: 16, fontWeight: 500, color: "rgba(255,255,255,0.78)", textAlign: "center", marginTop: 8 }}>
                  {roleLabels}
                  {/* Pro badge inline — only when subscribed */}
                  {isSkipper && isPro && (
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: 4,
                      background: "rgba(201,168,76,0.2)", border: "1px solid rgba(201,168,76,0.5)",
                      borderRadius: 20, padding: "2px 8px", fontSize: 11, fontWeight: 700,
                      color: "#E6C255", marginLeft: 8,
                    }}>
                      <Star style={{ width: 9, height: 9, fill: "#E6C255", color: "#E6C255" }} /> Pro
                    </span>
                  )}
                </p>
              )}

              {user.city && user.country_of_residence && (
                <p className="flex items-center gap-1.5" style={{ fontSize: 15, fontWeight: 500, color: "rgba(255,255,255,0.72)", textAlign: "center", marginTop: 10 }}>
                  <MapPin style={{ width: 14, height: 14, flexShrink: 0 }} />
                  <span>{user.city}, {user.country_of_residence}</span>
                </p>
              )}

              {user.BURA_ID && (
                <div style={{
                  width: "fit-content",
                  minWidth: 180,
                  padding: "12px 18px",
                  margin: "18px auto 0 auto",
                  borderRadius: 14,
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.28)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                }}>
                  <span style={{ fontSize: 11, letterSpacing: "0.08em", color: "rgba(255,255,255,0.62)", textTransform: "uppercase", fontWeight: 600 }}>
                    BURA ID
                  </span>
                  <span style={{ fontSize: 18, fontWeight: 700, color: "#FFFFFF", fontFamily: "monospace", letterSpacing: "0.05em" }}>
                    {user.BURA_ID}
                  </span>
                </div>
              )}

              {/* Pro upsell — mobile */}
              {isSkipper && !proLoading && !isPro && (
                <div style={{ marginTop: 18, width: "100%" }}>
                  <ProUpsellBanner mobile />
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 22, width: "100%" }}>
                {/* if its a skipper show editProfileCard */}
                {isSkipper && (
                  <button
                    onClick={() => setShowEditProfile(true)}
                    style={{
                      width: "100%", height: 48, borderRadius: 12,
                      background: "rgba(255,255,255,0.12)", color: "#FFFFFF",
                      border: "1px solid rgba(255,255,255,0.35)",
                      fontWeight: 600, fontSize: 16,
                      cursor: "pointer", transition: "all 0.2s ease",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.25)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
                  >
                    <User className="h-4 w-4" /> Edit Profile
                  </button>
                )}
                {/* if its a charter show route to charter Edit profile */}
                {isCharter && (
                  <button
                    onClick={() => navigate("/profile-setup-charter")}
                    style={{
                      width: "100%", height: 48, borderRadius: 12,
                      background: "rgba(255,255,255,0.12)", color: "#FFFFFF",
                      border: "1px solid rgba(255,255,255,0.35)",
                      fontWeight: 600, fontSize: 16,
                      cursor: "pointer", transition: "all 0.2s ease",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.25)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
                  >
                    <User className="h-4 w-4" /> Edit Profile
                  </button>
                )}
                <ProfileActions user={user} onExportPDF={handleExportPDF} mobileInline />
              </div>
            </div>
          ) : (
            /* Desktop layout */
            <div style={{ display: "flex", flexDirection: "column", gap: 20, position: "relative", zIndex: 10 }}>
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <PhotoBox size={170} />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <h1 style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2, color: "#FFFFFF" }}>
                        {displayName}
                      </h1>
                      {/* Pro badge next to name — only when subscribed */}
                      {isSkipper && isPro && (
                        <span style={{
                          display: "inline-flex", alignItems: "center", gap: 4,
                          background: "rgba(201,168,76,0.2)", border: "1px solid rgba(201,168,76,0.5)",
                          borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 700, color: "#E6C255",
                        }}>
                          <Star style={{ width: 10, height: 10, fill: "#E6C255", color: "#E6C255" }} /> Pro
                        </span>
                      )}
                    </div>
                  {roleLabels && (
                    <p style={{ fontSize: 15, color: "rgba(255,255,255,0.75)", marginBottom: 8 }}>
                      {roleLabels}
                    </p>
                  )}
                  {user.city && user.country_of_residence && (
                    <p className="flex items-center gap-1.5" style={{ fontSize: 14, color: "rgba(255,255,255,0.65)", marginBottom: 10 }}>
                      <MapPin style={{ width: 14, height: 14 }} />
                      {user.city}, {user.country_of_residence}
                    </p>
                  )}
                  {user.BURA_ID && (
                    <div style={{
                      background: "rgba(255,255,255,0.15)",
                      border: "2px solid rgba(255,255,255,0.4)",
                      borderRadius: 10,
                      padding: "10px 18px",
                      display: "inline-flex",
                      flexDirection: "column",
                      gap: 3,
                      backdropFilter: "blur(8px)",
                    }}>
                      <span style={{ fontSize: 11, letterSpacing: "0.08em", color: "rgba(255,255,255,0.65)", textTransform: "uppercase", fontWeight: 600 }}>
                        BuraCrew-ID
                      </span>
                      <span style={{ fontSize: 17, fontWeight: 700, color: "#FFFFFF", fontFamily: "monospace", letterSpacing: "0.05em" }}>
                        {user.BURA_ID}
                      </span>
                    </div>
                  )}
                </div>
              </div>

                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <ProfileActions user={user} onExportPDF={handleExportPDF} />
                  {isSkipper && (
                    <button
                      onClick={() => setShowEditProfile(true)}
                      style={{
                        background: "rgba(255,255,255,0.12)", color: "#FFFFFF",
                        border: "1px solid rgba(255,255,255,0.35)", borderRadius: 10,
                        padding: "0 18px", fontWeight: 600, fontSize: 14,
                        cursor: "pointer", transition: "all 0.2s ease",
                        display: "flex", alignItems: "center", gap: 8, height: 42,
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.25)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
                    >
                      <User className="h-4 w-4" /> Edit Profile
                    </button>
                  )}
                  {isCharter && (
                    <button
                      onClick={() => navigate("/profile-setup-charter")}
                      style={{
                        background: "rgba(255,255,255,0.12)", color: "#FFFFFF",
                        border: "1px solid rgba(255,255,255,0.35)", borderRadius: 10,
                        padding: "0 18px", fontWeight: 600, fontSize: 14,
                        cursor: "pointer", transition: "all 0.2s ease",
                        display: "flex", alignItems: "center", gap: 8, height: 42,
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.25)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
                    >
                      <User className="h-4 w-4" /> Edit Profile
                    </button>
                  )}
                </div>
              </div>

              {/* Pro upsell banner — desktop, shown when not subscribed */}
              {isSkipper && !proLoading && !isPro && <ProUpsellBanner />}
            </div>
          )}
        </div>

        <EditProfileCard
          isOpen={showEditProfile}
          onClose={() => setShowEditProfile(false)}
          completionPercentage={calculateProfileCompletion(user)}
        />

        {/* Section grid */}
        <div
          ref={profileContentRef}
          className="grid grid-cols-1 md:grid-cols-3"
          style={{ gap: 24 }}
        >
          {/* Basic Info */}
          <SectionCard title="Basic Info">
            <InfoField label="Full Name" value={displayName} icon={User} />
            <InfoField label="Place of Birth" value={[user.city_of_birth, user.country_of_birth].filter(Boolean).join(", ") || undefined} icon={MapPin} />
            <InfoField label="Passport / ID Number" value={user.passport_id_number} icon={CreditCard} />
          </SectionCard>

          {/* Contact Information */}
          <SectionCard title="Contact Information">
            <InfoField label="Email" value={sessionEmail || user.email} icon={Mail} />
            <InfoField label="Address" value={[user.street_address, user.city, user.country_of_residence].filter(Boolean).join(", ") || undefined} icon={MapPin} />
            <InfoField label="Phone Number" value={user.phone_number} icon={Phone} />
            {user.whatsapp_number && <InfoField label="WhatsApp" value={user.whatsapp_number} icon={MessageSquare} />}
          </SectionCard>

          {/* Personal */}
          <SectionCard title="Personal">
            {user.spoken_languages && user.spoken_languages.length > 0 && (
              <InfoField label="Languages Spoken" value={user.spoken_languages.join(", ")} icon={Languages} />
            )}
            {user.education_level && <InfoField label="Education Level" value={user.education_level} icon={GraduationCap} />}
            {user.educational_certifications && <InfoField label="Educational Certifications" value={user.educational_certifications} icon={FileCheck} />}
            {user.booking_partners && user.booking_partners.length > 0 && (
              <InfoField label="Booking Partners" value={user.booking_partners.join(", ")} icon={Users2} />
            )}
            {!user.spoken_languages?.length && !user.education_level && !user.educational_certifications && !user.booking_partners?.length && (
              <div style={{ fontSize: 14, color: "#64748B", fontStyle: "italic" }}>No personal information provided</div>
            )}
          </SectionCard>

          {/* Professional Information */}
          {isSkipper && (
            <SectionCard title="Professional Information" colSpan={2}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0">
                {user.roles && user.roles.length > 0 && (
                  <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                    <Briefcase style={{ width: 18, height: 18, color: "#64748B", marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 500, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Roles</div>
                      <div className="flex flex-wrap gap-1.5">
                        {user.roles.map((role: string, i: number) => <TagPill key={i}>{role}</TagPill>)}
                      </div>
                    </div>
                  </div>
                )}
                {user.years_experience && <InfoField label="Years of Experience" value={user.years_experience} icon={Clock} />}
                {user.previous_companies && <InfoField label="Previous Companies" value={user.previous_companies} icon={Building2} />}
                {user.work_locations && user.work_locations.length > 0 && <InfoField label="Work Locations" value={user.work_locations.join(", ")} icon={Navigation} />}
                <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                  <Shield style={{ width: 18, height: 18, color: "#64748B", marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 500, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Insurance Status</div>
                    <div className="flex items-center gap-2">
                      <span style={{ fontSize: 15, fontWeight: 500, color: hasInsuranceFile ? "#059669" : "#DC2626" }}>
                        {hasInsuranceFile ? "Insured" : "Not Insured"}
                      </span>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 999,
                        background: hasInsuranceFile ? "#ECFDF5" : "#FEF2F2",
                        color: hasInsuranceFile ? "#059669" : "#DC2626",
                      }}>
                        {hasInsuranceFile ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>
                {user.insurance_expiry && <InfoField label="Insurance Expiry" value={new Date(user.insurance_expiry).toLocaleDateString()} icon={Calendar} />}
              </div>
            </SectionCard>
          )}

          {/* Availability */}
          {isSkipper && user.available_dates && (
            <SectionCard title="Availability">
              <InfoField label="Start Date" value={new Date(user.available_dates[0]).toLocaleDateString()} icon={Calendar} />
              <InfoField label="End Date" value={new Date(user.available_dates[user.available_dates.length - 1]).toLocaleDateString()} icon={Calendar} />
            </SectionCard>
          )}

          {/* Preferences */}
          <SectionCard title="Preferences">
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(preferences).map(([key, value]) => {
                const label = key.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
                return (
                  <div key={key} style={{
                    background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: 12,
                    padding: 14, textAlign: "center",
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
                      {label}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: value ? "#059669" : "#DC2626" }}>
                      {value ? "Yes" : "No"}
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>

          {/* Licenses */}
          {isSkipper && (
            <SectionCard title="Licenses" colSpan={2}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0">
                <InfoField label="Skipper License" value={user.skipper_license === "license-file.pdf" ? "License uploaded" : user.skipper_license} icon={Ship} />

                {vesselExp.length > 0 && (
                  <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                    <Anchor style={{ width: 18, height: 18, color: "#64748B", marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 500, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Vessel Experience</div>
                      <div className="flex flex-wrap gap-1.5">
                        {vesselExp.map((v: string, i: number) => <TagPill key={i}>{String(v)}</TagPill>)}
                      </div>
                    </div>
                  </div>
                )}

                {user.teaching_experience && <InfoField label="Teaching Experience" value="Yes" icon={GraduationCap} />}

                {otherCerts.length > 0 && (
                  <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                    <FileCheck style={{ width: 18, height: 18, color: "#64748B", marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 500, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Other Relevant Certificates</div>
                      <div className="flex flex-wrap gap-1.5">
                        {otherCerts.map((c, i) => <TagPill key={i}>{c}</TagPill>)}
                      </div>
                    </div>
                  </div>
                )}

                {otherLicenses.length > 0 && (
                  <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                    <FileCheck style={{ width: 18, height: 18, color: "#64748B", marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 500, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Other Licenses</div>
                      <div className="flex flex-wrap gap-1.5">
                        {otherLicenses.map((l, i) => <TagPill key={i}>{l}</TagPill>)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </SectionCard>
          )}

          {/* Additional */}
          {(user.testimonials || user.professional_bio) && (
            <SectionCard title="Additional">
              {user.professional_bio && <InfoField label="Bio" value={user.professional_bio} icon={User} />}
              {user.testimonials && <InfoField label="Testimonials" value={user.testimonials} icon={MessageSquare} />}
            </SectionCard>
          )}

          {/* Business Information Card */}
          {(user.company_name || user.tax_id || user.vat_percentage || user.iban || user.swift || user.bank_name) && (
            <SectionCard title="Business Information" colSpan={2}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0">
                {user.company_name && <InfoField label="Company Name" value={user.company_name} icon={Building2} />}
                {user.tax_id && <InfoField label="Tax ID / VAT Number" value={user.tax_id} icon={Receipt} />}
                {user.vat_percentage && <InfoField label="VAT Percentage" value={`${user.vat_percentage}%`} icon={FileText} />}
                {user.bank_name && <InfoField label="Bank Name" value={user.bank_name} icon={Landmark} />}
                {user.iban && <InfoField label="IBAN" value={user.iban} icon={CreditCard} />}
                {user.swift && <InfoField label="SWIFT / BIC Code" value={user.swift} icon={Globe} />}
              </div>
            </SectionCard>
          )}

          {/* Documents */}
          {user.documents && (
            <SectionCard title="Documents" colSpan={3}>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {Array.isArray(user.documents) && user.documents.map((document: any, index: number) => (
                  <a
                    key={index}
                    href={document.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      background: "#FAFAFA",
                      border: "1px dashed #CBD5E1",
                      borderRadius: 12,
                      padding: 18,
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      cursor: "pointer",
                      transition: "background 160ms ease",
                      textDecoration: "none",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = "#F1F5F9")}
                    onMouseLeave={e => (e.currentTarget.style.background = "#FAFAFA")}
                  >
                    <FileText style={{ width: 18, height: 18, color: "#64748B", flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500, color: "#111827" }}>
                        {document.type?.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase()) || "Document"}
                      </div>
                      <div style={{ fontSize: 12, color: "#64748B" }}>Click to view</div>
                    </div>
                  </a>
                ))}
              </div>
            </SectionCard>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};
export default ProfilePage;