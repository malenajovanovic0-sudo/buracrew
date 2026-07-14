import {
  User,
  Phone,
  MapPin,
  Languages,
  GraduationCap,
  Ship,
  Navigation,
  Calendar,
  Briefcase,
  CreditCard,
  Clock,
  Building2,
  Shield,
  MessageSquare,
  FileCheck,
  FileText,
  Globe,
  Anchor,
  Landmark,
  Receipt,
  Users2,
} from "lucide-react";

const toArray = (v: unknown): string[] =>
  Array.isArray(v)
    ? v
    : typeof v === "string"
      ? v.split(",").map(s => s.trim()).filter(Boolean)
      : [];

const safeArray = (v: unknown): any[] => (Array.isArray(v) ? v : []);

interface ProfilePDFLayoutProps {
  user: any;
  profilePhotoUrl: string | null;
  skipperLocation: any;
  hasInsuranceFile: boolean;
}

const InfoField = ({ label, value, icon: Icon }: { label: string; value?: string | null; icon?: any }) => (
  <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
    {Icon && <Icon style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />}
    <div>
      <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 15, fontWeight: 500, color: '#111827' }}>
        {value || 'Not provided'}
      </div>
    </div>
  </div>
);

const SectionCard = ({ title, children, colSpan = 1 }: { title: string; children: React.ReactNode; colSpan?: number }) => {
  const spanClass = colSpan === 3 ? 'col-span-3' : colSpan === 2 ? 'col-span-2' : '';
  return (
    <div
      className={spanClass}
      style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 14, boxShadow: '0 4px 14px rgba(0,0,0,0.04)' }}
    >
      <div className="p-6">
        <h3 style={{ fontSize: 18, fontWeight: 600, color: '#0F172A', marginBottom: 16, letterSpacing: '-0.02em' }}>
          {title}
        </h3>
        {children}
      </div>
    </div>
  );
};

const TagPill = ({ children }: { children: React.ReactNode }) => (
  <span style={{ background: '#EEF2F7', color: '#334155', borderRadius: 999, padding: '4px 10px', fontSize: 13, fontWeight: 500, display: 'inline-block' }}>
    {children}
  </span>
);

const ProfilePDFLayout = ({
  user,
  profilePhotoUrl,
  hasInsuranceFile,
}: ProfilePDFLayoutProps) => {
  const isSkipper = user.role === "skipper";

  const otherCerts = toArray(user?.other_certifications);
  const otherLicenses = toArray(user?.other_licenses);
  const vesselExp = safeArray(user?.vessel_experience);

  const defaultPreferences = {
    is_smoker: false,
    allows_kids: false,
    allows_pets: false,
    lgbtq_friendly: false,
    has_visible_tattoos: false,
  };

  const preferences = user.preferences
    ? {
        is_smoker: user.preferences.is_smoker ?? false,
        allows_kids: user.preferences.allows_kids ?? false,
        allows_pets: user.preferences.allows_pets ?? false,
        lgbtq_friendly: user.preferences.lgbtq_friendly ?? false,
        has_visible_tattoos: user.preferences.has_visible_tattoos ?? false,
      }
    : defaultPreferences;

  const displayName = user.name
    ?.split(' ')
    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  const roleLabels = user.roles && user.roles.length > 0
    ? user.roles.map((r: string) => r.charAt(0).toUpperCase() + r.slice(1)).join(' · ')
    : user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : '';

  const buraId = user.BURA_ID ?? user.bura_id;
  const isInsured = hasInsuranceFile && !!user.insurance_expiry && new Date(user.insurance_expiry) > new Date();

  return (
    <div className="w-full min-h-screen bg-white text-black max-w-[1024px]">
      <div className="container mx-auto py-4 space-y-6 px-4 md:px-6">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Hero header */}
          <div
            style={{
              background: '#0F2A44',
              borderRadius: 16,
              padding: '32px 36px',
              color: '#FFFFFF',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div className="flex items-center gap-5">
              <div style={{ width: 170, height: 170, borderRadius: 18, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.18)', flexShrink: 0, background: 'rgba(255,255,255,0.08)', boxShadow: '0 6px 18px rgba(0,0,0,0.2)' }}>
                {profilePhotoUrl ? (
                  <img src={profilePhotoUrl} alt={user.name} className="w-full h-full object-cover object-center" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User style={{ width: 36, height: 36, color: 'rgba(255,255,255,0.5)' }} />
                  </div>
                )}
              </div>
              <div>
                <h1 style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.2, color: '#FFFFFF', marginBottom: 4 }}>
                  {displayName}
                </h1>
                {roleLabels && (
                  <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)', marginBottom: 8 }}>{roleLabels}</p>
                )}
                {user.city && user.country_of_residence && (
                  <p className="flex items-center gap-1.5" style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', marginBottom: 10 }}>
                    <MapPin style={{ width: 14, height: 14 }} />
                    {user.city}, {user.country_of_residence}
                  </p>
                )}
                {buraId && (
                  <div style={{ background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.4)', borderRadius: 10, padding: '10px 18px', display: 'inline-flex', flexDirection: 'column', gap: 3 }}>
                    <span style={{ fontSize: 11, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', fontWeight: 600 }}>BuraCrew-ID</span>
                    <span style={{ fontSize: 17, fontWeight: 700, color: '#FFFFFF', fontFamily: 'monospace', letterSpacing: '0.05em' }}>{buraId}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section grid */}
          <div className="grid grid-cols-3" style={{ gap: 24 }}>

            {/* Basic Info */}
            <SectionCard title="Basic Info">
              <InfoField label="Full Name" value={displayName} icon={User} />
              <InfoField label="Place of Birth" value={[user.city_of_birth, user.country_of_birth].filter(Boolean).join(', ') || undefined} icon={MapPin} />
              <InfoField label="Passport / ID Number" value={user.passport_id_number} icon={CreditCard} />
            </SectionCard>

            {/* Contact Information */}
            <SectionCard title="Contact Information">
              <InfoField label="Address" value={[user.street_address, user.city, user.country_of_residence].filter(Boolean).join(', ') || undefined} icon={MapPin} />
              <InfoField label="Phone Number" value={user.phone_number} icon={Phone} />
              {user.whatsapp_number && <InfoField label="WhatsApp" value={user.whatsapp_number} icon={MessageSquare} />}
            </SectionCard>

            {/* Personal */}
            <SectionCard title="Personal">
              {user.spoken_languages && user.spoken_languages.length > 0 && (
                <InfoField label="Languages Spoken" value={Array.isArray(user.spoken_languages) ? user.spoken_languages.join(', ') : user.spoken_languages} icon={Languages} />
              )}
              {user.education_level && <InfoField label="Education Level" value={user.education_level} icon={GraduationCap} />}
              {user.educational_certifications && <InfoField label="Educational Certifications" value={user.educational_certifications} icon={FileCheck} />}
              {user.booking_partners && user.booking_partners.length > 0 && (
                <InfoField label="Booking Partners" value={user.booking_partners.join(', ')} icon={Users2} />
              )}
              {!user.spoken_languages?.length && !user.education_level && !user.educational_certifications && !user.booking_partners?.length && (
                <div style={{ fontSize: 14, color: '#64748B', fontStyle: 'italic' }}>No personal information provided</div>
              )}
            </SectionCard>

            {/* Professional Information */}
            {isSkipper && (
              <SectionCard title="Professional Information" colSpan={2}>
                <div className="grid grid-cols-2 gap-x-12 gap-y-0">
                  {user.roles && user.roles.length > 0 && (
                    <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                      <Briefcase style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Roles</div>
                        <div className="flex flex-wrap gap-1.5">
                          {user.roles.map((role: string, i: number) => <TagPill key={i}>{role}</TagPill>)}
                        </div>
                      </div>
                    </div>
                  )}
                  {user.years_experience && <InfoField label="Years of Experience" value={user.years_experience} icon={Clock} />}
                  {user.previous_companies && <InfoField label="Previous Companies" value={user.previous_companies} icon={Building2} />}
                  {user.work_locations && user.work_locations.length > 0 && (
                    <InfoField label="Work Locations" value={Array.isArray(user.work_locations) ? user.work_locations.join(', ') : user.work_locations} icon={Navigation} />
                  )}
                  <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                    <Shield style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Insurance Status</div>
                      <div className="flex items-center gap-2">
                        <span style={{ fontSize: 15, fontWeight: 500, color: isInsured ? '#059669' : '#DC2626' }}>
                          {isInsured ? 'Insured' : 'Not Insured'}
                        </span>
                        <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: isInsured ? '#ECFDF5' : '#FEF2F2', color: isInsured ? '#059669' : '#DC2626' }}>
                          {isInsured ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {user.insurance_expiry && <InfoField label="Insurance Expiry" value={new Date(user.insurance_expiry).toLocaleDateString()} icon={Calendar} />}
                </div>
              </SectionCard>
            )}

            {/* Availability */}
            {isSkipper && user.available_dates && user.available_dates.length > 0 && (
              <SectionCard title="Availability">
                <InfoField
                  label="Start Date"
                  value={new Date(user.available_dates[0]).toLocaleDateString()}
                  icon={Calendar}
                />
                <InfoField
                  label="End Date"
                  value={new Date(user.available_dates[user.available_dates.length - 1]).toLocaleDateString()}
                  icon={Calendar}
                />
              </SectionCard>
            )}

            {/* Preferences */}
            <SectionCard title="Preferences">
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(preferences).map(([key, value]) => {
                  const label = key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
                  return (
                    <div key={key} style={{ background: '#F8FAFC', border: '1px solid #E5E7EB', borderRadius: 12, padding: 14, textAlign: 'center' }}>
                      <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{label}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: value ? '#059669' : '#DC2626' }}>{value ? 'Yes' : 'No'}</div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>

            {/* Licenses */}
            {isSkipper && (
              <SectionCard title="Licenses" colSpan={2}>
                <div className="grid grid-cols-2 gap-x-12 gap-y-0">
                  <InfoField label="Skipper License" value={user.skipper_license === 'license-file.pdf' ? 'License uploaded' : user.skipper_license} icon={Ship} />
                  {vesselExp.length > 0 && (
                    <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                      <Anchor style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Vessel Experience</div>
                        <div className="flex flex-wrap gap-1.5">
                          {vesselExp.map((v: any, i: number) => <TagPill key={i}>{String(v)}</TagPill>)}
                        </div>
                      </div>
                    </div>
                  )}
                  {user.teaching_experience !== undefined && (
                    <InfoField label="Teaching Experience" value={user.teaching_experience ? 'Yes' : 'No'} icon={GraduationCap} />
                  )}
                  {otherCerts.length > 0 && (
                    <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                      <FileCheck style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Other Relevant Certificates</div>
                        <div className="flex flex-wrap gap-1.5">
                          {otherCerts.map((c, i) => <TagPill key={i}>{c}</TagPill>)}
                        </div>
                      </div>
                    </div>
                  )}
                  {otherLicenses.length > 0 && (
                    <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                      <FileCheck style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Other Licenses</div>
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

            {/* Business Information */}
            {(user.company_name || user.tax_id || user.vat_percentage || user.iban || user.swift || user.bank_name) && (
              <SectionCard title="Business Information" colSpan={2}>
                <div className="grid grid-cols-2 gap-x-12 gap-y-0">
                  {user.company_name && <InfoField label="Company Name" value={user.company_name} icon={Building2} />}
                  {user.tax_id && <InfoField label="Tax ID / VAT Number" value={user.tax_id} icon={Receipt} />}
                  {user.vat_percentage && <InfoField label="VAT Percentage" value={`${user.vat_percentage}%`} icon={FileText} />}
                  {user.bank_name && <InfoField label="Bank Name" value={user.bank_name} icon={Landmark} />}
                  {user.iban && <InfoField label="IBAN" value={user.iban} icon={CreditCard} />}
                  {user.swift && <InfoField label="SWIFT / BIC Code" value={user.swift} icon={Globe} />}
                </div>
              </SectionCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePDFLayout;
