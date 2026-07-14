interface CharterProfileReviewStepProps {
  companyName: string;
  email: string;
  oib: string;
  contactNumbers: string[] | string;
  headquarters: string;
  homeMarina: string;
  otherMarinas: string;
  fleetSize: string;
  onSubmit?: () => void;
}

const ReviewItem = ({ label, value }: { label: string; value?: string | null }) => (
  <div>
    <div style={{
      fontSize: "12px",
      letterSpacing: "0.06em",
      textTransform: "uppercase" as const,
      color: "#5D738A",
      fontWeight: 650,
      marginBottom: "6px",
    }}>{label}</div>
    {value ? (
      <div style={{ fontSize: "15px", fontWeight: 500, color: "#0B1F35", lineHeight: 1.4 }}>{value}</div>
    ) : (
      <div style={{ fontSize: "15px", fontWeight: 450, color: "rgba(11,31,53,0.45)", fontStyle: "italic", lineHeight: 1.4 }}>Not provided</div>
    )}
  </div>
);

const SectionBlock = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{
    background: "#FFFFFF",
    border: "1px solid #EEF3FA",
    borderRadius: "16px",
    padding: "22px 24px",
    marginBottom: "18px",
  }}>
    <div style={{ fontSize: "18px", fontWeight: 650, color: "#0B1F35", marginBottom: "16px" }}>{title}</div>
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: "18px 28px",
    }} className="max-sm:!grid-cols-1">
      {children}
    </div>
  </div>
);

const CharterProfileReviewStep = ({
  companyName,
  email,
  oib,
  contactNumbers,
  headquarters,
  homeMarina,
  otherMarinas,
  fleetSize,
  onSubmit,
}: CharterProfileReviewStepProps) => {
  const formattedPhones = Array.isArray(contactNumbers)
    ? contactNumbers.filter((n) => n.trim()).join(", ")
    : contactNumbers;

  return (
    <div>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <h2 style={{ fontSize: "34px", fontWeight: 750, letterSpacing: "-0.03em", color: "#0B1F35" }}>
          Review Your Information
        </h2>
        <p style={{ fontSize: "16px", fontWeight: 400, color: "#5D738A", lineHeight: 1.6, marginTop: "8px" }}>
          Please review your charter company information before submitting
        </p>
      </div>

      {/* Company Details */}
      <SectionBlock title="Company Details">
        <ReviewItem label="Company Name" value={companyName} />
        <ReviewItem label="Email" value={email} />
        <ReviewItem label="OIB" value={oib} />
        <ReviewItem label="Contact Numbers" value={formattedPhones || undefined} />
      </SectionBlock>

      {/* Location Information */}
      <SectionBlock title="Location Information">
        <ReviewItem label="Headquarters" value={headquarters} />
        <ReviewItem label="Home Marina" value={homeMarina} />
        <div style={{ gridColumn: "1 / -1" }}>
          <ReviewItem label="Other Marinas" value={otherMarinas} />
        </div>
      </SectionBlock>

      {/* Fleet Information */}
      <SectionBlock title="Fleet Information">
        <ReviewItem label="Number of Boats" value={fleetSize} />
      </SectionBlock>



      {/* Submit */}
      <div style={{ display: "flex", justifyContent: "center", marginTop: "24px" }}>
        <button
          type="button"
          onClick={onSubmit}
          style={{
            background: "linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)",
            color: "#FFFFFF",
            borderRadius: "14px",
            padding: "12px 26px",
            fontSize: "15px",
            fontWeight: 700,
            border: "none",
            boxShadow: "0px 14px 30px rgba(30,79,122,0.20)",
            cursor: "pointer",
            transition: "all 160ms ease",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.05)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.filter = "none"; e.currentTarget.style.transform = "none"; }}
        >
          Submit Application
        </button>
      </div>
    </div>
  );
};

export default CharterProfileReviewStep;
