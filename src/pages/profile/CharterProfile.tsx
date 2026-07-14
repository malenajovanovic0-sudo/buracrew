import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Building2, User } from "lucide-react";

const CharterProfile = () => {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [profilePhoto, setProfilePhoto] = useState<any | null>(null);
  const [isPhotoLoading, setIsPhotoLoading] = useState(false);

  useEffect(() => {
    const loadProfilePhoto = async () => {
      if (user?.documents) {
        setIsPhotoLoading(true);
        try {
          const profilePhoto = user.documents.find((doc: any) => doc.type === "profile_photo");
          console.log(profilePhoto);
          console.log(profilePhoto.url);
          if (profilePhoto?.url) {
            setProfilePhoto(profilePhoto);
          }
        } catch (error) {
          console.error("Error loading profile photo:", error);
        } finally {
          setIsPhotoLoading(false);
        }
      }
    };
    loadProfilePhoto();
  }, [user?.documents]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex-1 p-8 pt-6">
          <p>Loading profile...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!user) {
    return (
      <DashboardLayout>
        <div className="flex-1 p-8 pt-6">
          <p>No user found. Please log in again.</p>
        </div>
      </DashboardLayout>
    );
  }

  if (user.role !== "charter") {
    return (
      <DashboardLayout>
        <div className="flex-1 p-8 pt-6">
          <p>Access denied. This page is only for charter companies.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto py-4 md:py-6 space-y-8 px-4 md:px-6">
        {/* Premium Header Strip */}
        <div
          className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          style={{
            background: "linear-gradient(135deg, #0B1F35 0%, #102A46 100%)",
            padding: "36px 40px",
            color: "#FFFFFF",
            borderRadius: 16,
          }}
        >
          <div>
            <h1
              style={{
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                lineHeight: 1.2,
                color: "#FFFFFF",
              }}
            >
              {user.company_name || user.name}
            </h1>
            <span style={{ fontSize: 14, opacity: 0.75 }}>Charter Company</span>
          </div>
          <button
            onClick={() => navigate("/profile-setup-charter")}
            style={{
              background: "rgba(255,255,255,0.12)",
              color: "#FFFFFF",
              border: "1px solid rgba(255,255,255,0.25)",
              borderRadius: 12,
              padding: "10px 18px",
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
              transition: "background 160ms ease",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.18)")}
            onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
          >
            <User className="h-4 w-4" />
            Edit Profile
          </button>
        </div>

        {/* Main Content */}
        <div className="grid gap-8 grid-cols-1 md:grid-cols-3">
          {/* Left: Company Identity */}
          <div
            className="md:col-span-1 flex flex-col"
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              boxShadow: "0px 18px 50px rgba(11,31,53,0.08)",
              padding: 32,
              border: "none",
            }}
          >
            <span
              style={{
                fontSize: 12,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#5D738A",
                marginBottom: 12,
                display: "block",
              }}
            >
              Company Identity
            </span>

            {/* Logo Container */}
            <div
              style={{
                background: "#F5F9FF",
                borderRadius: 14,
                padding: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 180,
                marginBottom: 24,
              }}
            >
              {isPhotoLoading ? (
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400" />
              ) : profilePhoto ? (
                <img
                  src={profilePhoto.url}
                  alt={user.company_name || user.name}
                  className="max-h-40 object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Building2 className="h-12 w-12" style={{ color: "#5D738A" }} />
                  <p style={{ fontSize: 13, color: "#5D738A" }}>No company logo</p>
                </div>
              )}
            </div>

            {/* Name + Badge */}
            <h2
              style={{
                fontSize: 20,
                fontWeight: 650,
                color: "#0B1F35",
                letterSpacing: "-0.02em",
                marginBottom: 6,
              }}
            >
              {user.company_name || user.name}
            </h2>
            <Badge variant="outline" className="capitalize w-fit" style={{ color: "#5D738A", borderColor: "#D9E5F3" }}>
              Charter Company
            </Badge>

            {user.BURA_ID && (
              <div style={{ marginTop: 24 }}>
                <div
                  style={{
                    fontSize: 12,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "#5D738A",
                    marginBottom: 8,
                  }}
                >
                  BURA-ID
                </div>
                <div
                  style={{
                    background: "#F5F9FF",
                    border: "1px solid #D9E5F3",
                    borderRadius: 14,
                    padding: 18,
                    fontFamily: "monospace",
                    fontSize: 15,
                    fontWeight: 600,
                    color: "#0B1F35",
                    letterSpacing: "0.04em",
                  }}
                >
                  {user.BURA_ID}
                </div>
              </div>
            )}
          </div>

          {/* Right: Company Information */}
          <div
            className="md:col-span-2 flex flex-col relative overflow-hidden"
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              boxShadow: "0px 18px 50px rgba(11,31,53,0.08)",
              padding: 32,
              border: "none",
            }}
          >
            {/* Subtle maritime watermark */}
            <div
              className="pointer-events-none absolute bottom-0 right-0"
              style={{
                width: 200,
                height: 200,
                opacity: 0.04,
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B1F35' stroke-width='1' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='5' r='3'/%3E%3Cline x1='12' y1='22' x2='12' y2='8'/%3E%3Cpath d='M5 12H2a10 10 0 0 0 20 0h-3'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "bottom right",
                backgroundSize: "200px",
              }}
            />

            {/* Company Details */}
            <h3
              style={{
                fontSize: 18,
                fontWeight: 650,
                color: "#0B1F35",
                marginBottom: 24,
                letterSpacing: "-0.02em",
              }}
            >
              Company Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0">
              <InfoField label="Company Name" value={user.company_name || user.name} />
              <InfoField label="Email" value={user.email} />
              <InfoField
                label="Phone Numbers"
                value={
                  user.phone_numbers && user.phone_numbers.length > 0
                    ? user.phone_numbers.join(", ")
                    : undefined
                }
              />
              <InfoField label="Fleet Size" value={user.fleet_size ? `${user.fleet_size} boats` : undefined} />
            </div>

            {/* Divider */}
            <div style={{ borderTop: "1px solid #EEF3FA", margin: "24px 0" }} />

            {/* Operational Details */}
            <h3
              style={{
                fontSize: 18,
                fontWeight: 650,
                color: "#0B1F35",
                marginBottom: 24,
                letterSpacing: "-0.02em",
              }}
            >
              Operational Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0">
              <InfoField label="Headquarters" value={user.headquarters} />
              <InfoField label="Home Marina" value={user.home_marina} />
              <InfoField label="OIB" value={user.oib} />
              <InfoField
                label="Insurance Status"
                value={user.has_insurance ? "Active" : "Not provided"}
              />
            </div>

            {/* Other Marinas */}
            {user.other_marinas && user.other_marinas.length > 0 && (
              <>
                <div style={{ borderTop: "1px solid #EEF3FA", margin: "24px 0" }} />
                <h3
                  style={{
                    fontSize: 18,
                    fontWeight: 650,
                    color: "#0B1F35",
                    marginBottom: 16,
                    letterSpacing: "-0.02em",
                  }}
                >
                  Other Operating Marinas
                </h3>
                <div className="flex flex-wrap gap-2">
                  {user.other_marinas.map((marina: string, index: number) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      style={{
                        background: "#F5F9FF",
                        color: "#0B1F35",
                        border: "1px solid #D9E5F3",
                        borderRadius: 8,
                        fontWeight: 500,
                        fontSize: 13,
                      }}
                    >
                      {marina}
                    </Badge>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

/* Reusable info field */
const InfoField = ({ label, value }: { label: string; value?: string | null }) => (
  <div style={{ marginBottom: 18 }}>
    <div
      style={{
        fontSize: 13,
        color: "#5D738A",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        marginBottom: 4,
      }}
    >
      {label}
    </div>
    <div style={{ fontSize: 15, fontWeight: 500, color: "#0B1F35" }}>
      {value || "Not provided"}
    </div>
  </div>
);

export default CharterProfile;
