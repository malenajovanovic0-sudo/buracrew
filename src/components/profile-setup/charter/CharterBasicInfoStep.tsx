import { useRef } from "react";
import { Plus, Trash2, Upload } from "lucide-react";

interface CharterBasicInfoStepProps {
  oib: string;
  setOib: (value: string) => void;
  contactNumbers: string[];
  setContactNumbers: (value: string[]) => void;
  headquarters: string;
  setHeadquarters: (value: string) => void;
  homeMarina: string;
  setHomeMarina: (value: string) => void;
  otherMarinas: string;
  setOtherMarinas: (value: string) => void;
  fleetSize: string;
  setFleetSize: (value: string) => void;
  companyLogo: File | string | null;
  setCompanyLogo: (value: File | string | null) => void;
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "#FFFFFF",
  border: "1px solid rgba(217,229,243,1)",
  borderRadius: "12px",
  padding: "12px 14px",
  fontSize: "15px",
  color: "#0B1F35",
  outline: "none",
  transition: "border-color 160ms ease, box-shadow 160ms ease",
};

const labelStyle: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 650,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  color: "#5D738A",
  marginBottom: "8px",
  display: "block",
};

const helperStyle: React.CSSProperties = {
  fontSize: "13px",
  color: "#5D738A",
  lineHeight: 1.6,
  marginTop: "8px",
};

const handleFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.target.style.borderColor = "rgba(45,108,163,0.75)";
  e.target.style.boxShadow = "0px 0px 0px 4px rgba(45,108,163,0.12)";
};

const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.target.style.borderColor = "rgba(217,229,243,1)";
  e.target.style.boxShadow = "none";
};

const CharterBasicInfoStep = ({
  oib,
  setOib,
  contactNumbers,
  setContactNumbers,
  headquarters,
  setHeadquarters,
  homeMarina,
  setHomeMarina,
  otherMarinas,
  setOtherMarinas,
  fleetSize,
  setFleetSize,
  companyLogo,
  setCompanyLogo,
}: CharterBasicInfoStepProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/svg+xml"];
      if (!allowedTypes.includes(file.type)) {
        alert("Please upload a valid image file (JPEG, PNG, or SVG)");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      setCompanyLogo(file);
    }
  };

  const logoPreviewUrl = companyLogo
    ? companyLogo instanceof File
      ? URL.createObjectURL(companyLogo)
      : companyLogo
    : null;

  return (
    <div>
      {/* Section Header */}
      <div className="text-center mb-8">
        <h2
          style={{
            fontSize: "22px",
            fontWeight: 650,
            letterSpacing: "-0.02em",
            color: "#0B1F35",
          }}
        >
          Charter Company Information
        </h2>
        <p
          style={{
            fontSize: "14px",
            fontWeight: 400,
            color: "#5D738A",
            lineHeight: 1.6,
            marginTop: "8px",
          }}
        >
          Please provide your charter company details
        </p>
      </div>

      {/* Logo Upload */}
      <div style={{ marginBottom: "22px" }}>
        <label style={labelStyle}>Company Logo *</label>
        <div
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer flex items-center gap-4 transition-colors duration-150"
          style={{
            background: "#F5F9FF",
            border: "1px dashed rgba(45,108,163,0.45)",
            borderRadius: "14px",
            padding: "18px",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "rgba(45,108,163,0.7)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "rgba(45,108,163,0.45)";
          }}
        >
          <div className="flex-1 flex items-center gap-3">
            <Upload className="h-5 w-5 flex-shrink-0" style={{ color: "#5D738A" }} />
            <div>
              <p style={{ fontSize: "14px", color: "#5D738A", fontWeight: 500 }}>
                {companyLogo ? "Change logo" : "Click to upload your company logo"}
              </p>
              <p style={{ fontSize: "12px", color: "#5D738A", opacity: 0.7, marginTop: "2px" }}>
                JPEG, PNG, or SVG — max 5MB
              </p>
            </div>
          </div>
          {logoPreviewUrl && (
            <img
              src={logoPreviewUrl}
              alt="Company Logo"
              className="flex-shrink-0 object-contain rounded-lg"
              style={{ width: "52px", height: "52px" }}
            />
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/svg+xml"
          onChange={handleLogoUpload}
          className="hidden"
        />
      </div>

      {/* OIB */}
      <div style={{ marginBottom: "22px" }}>
        <label style={labelStyle}>OIB (Business Registration Number) *</label>
        <input
          type="text"
          value={oib}
          onChange={(e) => setOib(e.target.value)}
          placeholder="Enter your OIB number"
          style={inputStyle}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required
        />
      </div>

      {/* Contact Numbers */}
      <div style={{ marginBottom: "22px" }}>
        <div className="flex items-center justify-between" style={{ marginBottom: "8px" }}>
          <label style={{ ...labelStyle, marginBottom: 0 }}>Contact Number(s) *</label>
          <button
            type="button"
            onClick={() => setContactNumbers([...contactNumbers, ""])}
            className="flex items-center gap-1 transition-all duration-150"
            style={{
              background: "transparent",
              color: "#1E4F7A",
              border: "1px solid rgba(30,79,122,0.30)",
              borderRadius: "999px",
              padding: "8px 12px",
              fontSize: "13px",
              fontWeight: 650,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(45,108,163,0.08)";
              e.currentTarget.style.borderColor = "rgba(30,79,122,0.50)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.borderColor = "rgba(30,79,122,0.30)";
            }}
          >
            <Plus className="h-3.5 w-3.5" /> Add Number
          </button>
        </div>
        <div className="space-y-2">
          {contactNumbers.map((phone, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  const updated = [...contactNumbers];
                  updated[idx] = e.target.value;
                  setContactNumbers(updated);
                }}
                placeholder="e.g., +385 123 456 789"
                style={inputStyle}
                onFocus={handleFocus}
                onBlur={handleBlur}
                required={idx === 0}
              />
              {contactNumbers.length > 1 && (
                <button
                  type="button"
                  onClick={() => setContactNumbers(contactNumbers.filter((_, i) => i !== idx))}
                  className="flex-shrink-0 p-2 rounded-lg transition-colors duration-150"
                  style={{ color: "#dc2626" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(220,38,38,0.08)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Headquarters */}
      <div style={{ marginBottom: "22px" }}>
        <label style={labelStyle}>Charter Headquarters *</label>
        <input
          type="text"
          value={headquarters}
          onChange={(e) => setHeadquarters(e.target.value)}
          placeholder="e.g., Split, Croatia"
          style={inputStyle}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required
        />
      </div>

      {/* Home Marina */}
      <div style={{ marginBottom: "22px" }}>
        <label style={labelStyle}>Home Marina *</label>
        <input
          type="text"
          value={homeMarina}
          onChange={(e) => setHomeMarina(e.target.value)}
          placeholder="e.g., Marina Split"
          style={inputStyle}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required
        />
      </div>

      {/* Other Marinas */}
      <div style={{ marginBottom: "22px" }}>
        <label style={labelStyle}>Other Marina(s)</label>
        <textarea
          value={otherMarinas}
          onChange={(e) => setOtherMarinas(e.target.value)}
          placeholder="List other marinas where you operate (one per line or separated by commas)"
          style={{
            ...inputStyle,
            minHeight: "110px",
            resize: "none" as const,
          }}
          onFocus={handleFocus as any}
          onBlur={handleBlur as any}
        />
      </div>

      {/* Fleet Size */}
      <div style={{ marginBottom: "22px" }}>
        <label style={labelStyle}>Number of Boats in Fleet</label>
        <input
          type="number"
          value={fleetSize}
          onChange={(e) => setFleetSize(e.target.value)}
          placeholder="Enter number of boats"
          style={{ ...inputStyle, accentColor: "#2D6CA3" }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          min="0"
        />
        <p style={helperStyle}>
          This field is optional but helps us understand your operation size
        </p>
      </div>
    </div>
  );
};

export default CharterBasicInfoStep;
