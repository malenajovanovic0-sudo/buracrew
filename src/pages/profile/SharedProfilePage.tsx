import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  User,
  MapPin,
  Calendar,
  Ship,
  Phone,
  Navigation,
  Briefcase,
  CreditCard,
  GraduationCap,
  Languages,
  Users2,
  MessageSquare,
  Clock,
  Building2,
  Anchor,
  FileCheck,
  Shield,
} from "lucide-react";
import {
  getProfileByToken,
  getProfilePhotoUrl,
  getSkipperInfoById,
  getUploadedFiles,
} from "@/integrations/supabase/util/skipper";
import { useIsMobile } from "@/hooks/use-mobile";
import type { UserPreferences } from "@/types";

const defaultPreferences: UserPreferences = {
  is_smoker: false,
  allows_kids: false,
  allows_pets: false,
  lgbtq_friendly: false,
  has_visible_tattoos: false,
};

const toArray = (v: unknown): string[] =>
  Array.isArray(v)
    ? v
    : typeof v === "string"
      ? v.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

const safeArray = (v: unknown): any[] => (Array.isArray(v) ? v : []);

function buildDateRanges(dates: (string | Date)[] = []): string[] {
  if (!dates || dates.length === 0) return [];
  const normalized = dates
    .map((d) => {
      const dt = d instanceof Date ? d : new Date(d);
      return new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
    })
    .filter((d) => !isNaN(d.getTime()))
    .sort((a, b) => a.getTime() - b.getTime());
  if (normalized.length === 0) return [];
  const DAY = 24 * 60 * 60 * 1000;
  const ranges: { start: Date; end: Date }[] = [];
  let start = normalized[0];
  let end = normalized[0];
  for (let i = 1; i < normalized.length; i++) {
    const current = normalized[i];
    if (current.getTime() > end.getTime() + DAY) {
      ranges.push({ start, end });
      start = current;
      end = current;
    } else {
      end = current;
    }
  }
  ranges.push({ start, end });
  return ranges.map(({ start, end }) => {
    const s = start.toLocaleDateString("en-GB");
    const e = end.toLocaleDateString("en-GB");
    return s === e ? s : `${s} - ${e}`;
  });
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
  const spanClass = colSpan === 3 ? 'md:col-span-3' : colSpan === 2 ? 'md:col-span-2' : '';
  return (
    <div
      className={spanClass}
      style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 14, boxShadow: '0 4px 14px rgba(0,0,0,0.04)' }}
    >
      <div className="p-4 sm:p-6">
        <h3 className="text-lg sm:text-xl" style={{ fontWeight: 600, color: '#0F172A', marginBottom: 16, letterSpacing: '-0.02em' }}>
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

const SharedProfilePage = () => {
  const { shareToken } = useParams<{ shareToken: string }>();
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(true);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [skipperInfo, setSkipperInfo] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasInsuranceFile, setHasInsuranceFile] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!shareToken) return;
      setLoading(true);
      try {
        const data = await getProfileByToken(shareToken);
        setProfile(data);
        if (data.user?.id) {
          const [url, skipper, files] = await Promise.all([
            getProfilePhotoUrl(data.user.id),
            getSkipperInfoById(data.user.id),
            getUploadedFiles(data.user.id),
          ]);
          setPhotoUrl(url);
          setSkipperInfo(skipper);
          setHasInsuranceFile(!!files?.some((f: any) => f.name.startsWith("insurance.")));
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [shareToken]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-2xl font-bold">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-red-600">Error</h1>
          <p className="mt-2 text-gray-600">{error || "Unable to load profile"}</p>
        </div>
      </div>
    );
  }

  const { user } = profile;
  const data = { ...user, ...(skipperInfo ?? {}) };
  const isSkipper = data.role === "skipper";
  const otherCerts = toArray(data.other_certifications);
  const otherLicenses = toArray(data.other_licenses);
  const vesselExp = safeArray(data.vessel_experience);
  const availableDates: (string | Date)[] = data.available_dates ?? [];
  const availabilityRanges = buildDateRanges(availableDates);
  const preferences: UserPreferences = data.preferences
    ? {
        is_smoker: data.preferences.is_smoker ?? false,
        allows_kids: data.preferences.allows_kids ?? false,
        allows_pets: data.preferences.allows_pets ?? false,
        lgbtq_friendly: data.preferences.lgbtq_friendly ?? false,
        has_visible_tattoos: data.preferences.has_visible_tattoos ?? false,
      }
    : defaultPreferences;

  const displayName = data.name
    ?.split(' ')
    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  const roleLabels = data.roles && data.roles.length > 0
    ? data.roles.map((r: string) => r.charAt(0).toUpperCase() + r.slice(1)).join(' · ')
    : data.role ? data.role.charAt(0).toUpperCase() + data.role.slice(1) : '';

  const buraId = data.BURA_ID ?? data.bura_id;
  const isInsured = hasInsuranceFile && !!data.insurance_expiry && new Date(data.insurance_expiry) > new Date();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto pt-6 py-4 md:py-6 space-y-4 md:space-y-6 px-4 md:px-6">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Hero header */}
          <div
            style={{
              background: '#0F2A44',
              borderRadius: 16,
              padding: isMobile ? '28px 20px 24px 20px' : '32px 36px',
              color: '#FFFFFF',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {isMobile ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 10 }}>
                <div style={{ width: 120, height: 120, borderRadius: 18, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.18)', flexShrink: 0, background: 'rgba(255,255,255,0.08)', boxShadow: '0 6px 18px rgba(0,0,0,0.2)', marginBottom: 20 }}>
                  {photoUrl ? (
                    <img src={photoUrl} alt={data.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User style={{ width: 36, height: 36, color: 'rgba(255,255,255,0.5)' }} />
                    </div>
                  )}
                </div>
                <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.05, color: '#FFFFFF', textAlign: 'center' }}>
                  {displayName}
                </h1>
                {roleLabels && (
                  <p style={{ fontSize: 16, fontWeight: 500, color: 'rgba(255,255,255,0.78)', textAlign: 'center', marginTop: 8 }}>
                    {roleLabels}
                  </p>
                )}
                {data.city && data.country_of_residence && (
                  <p className="flex items-center gap-1.5" style={{ fontSize: 15, fontWeight: 500, color: 'rgba(255,255,255,0.72)', textAlign: 'center', marginTop: 10 }}>
                    <MapPin style={{ width: 14, height: 14, flexShrink: 0 }} />
                    <span>{data.city}, {data.country_of_residence}</span>
                  </p>
                )}
                {buraId && (
                  <div style={{ width: 'fit-content', minWidth: 180, padding: '12px 18px', margin: '18px auto 0 auto', borderRadius: 14, background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.28)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.62)', textTransform: 'uppercase', fontWeight: 600 }}>BURA ID</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF', fontFamily: 'monospace', letterSpacing: '0.05em' }}>{buraId}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-5 relative z-10">
                <div style={{ width: 170, height: 170, borderRadius: 18, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.18)', flexShrink: 0, background: 'rgba(255,255,255,0.08)', boxShadow: '0 6px 18px rgba(0,0,0,0.2)' }}>
                  {photoUrl ? (
                    <img src={photoUrl} alt={data.name} className="w-full h-full object-cover" />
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
                  {data.city && data.country_of_residence && (
                    <p className="flex items-center gap-1.5" style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', marginBottom: 10 }}>
                      <MapPin style={{ width: 14, height: 14 }} />
                      {data.city}, {data.country_of_residence}
                    </p>
                  )}
                  {buraId && (
                    <div style={{ background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.4)', borderRadius: 10, padding: '10px 18px', display: 'inline-flex', flexDirection: 'column', gap: 3, backdropFilter: 'blur(8px)' }}>
                      <span style={{ fontSize: 11, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', fontWeight: 600 }}>BuraCrew-ID</span>
                      <span style={{ fontSize: 17, fontWeight: 700, color: '#FFFFFF', fontFamily: 'monospace', letterSpacing: '0.05em' }}>{buraId}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section grid */}
          <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: 24 }}>

            {/* Basic Info */}
            <SectionCard title="Basic Info">
              <InfoField label="Full Name" value={displayName} icon={User} />
              <InfoField label="Place of Birth" value={[data.city_of_birth, data.country_of_birth].filter(Boolean).join(', ') || undefined} icon={MapPin} />
              <InfoField label="Passport / ID Number" value={data.passport_id_number} icon={CreditCard} />
            </SectionCard>

            {/* Contact Information */}
            <SectionCard title="Contact Information">
              <InfoField label="Address" value={[data.street_address, data.city, data.country_of_residence].filter(Boolean).join(', ') || undefined} icon={MapPin} />
              <InfoField label="Phone Number" value={data.phone_number} icon={Phone} />
              {data.whatsapp_number && <InfoField label="WhatsApp" value={data.whatsapp_number} icon={MessageSquare} />}
            </SectionCard>

            {/* Personal */}
            <SectionCard title="Personal">
              {data.spoken_languages && data.spoken_languages.length > 0 && (
                <InfoField label="Languages Spoken" value={Array.isArray(data.spoken_languages) ? data.spoken_languages.join(', ') : data.spoken_languages} icon={Languages} />
              )}
              {data.education_level && <InfoField label="Education Level" value={data.education_level} icon={GraduationCap} />}
              {data.educational_certifications && <InfoField label="Educational Certifications" value={data.educational_certifications} icon={FileCheck} />}
              {data.booking_partners && data.booking_partners.length > 0 && (
                <InfoField label="Booking Partners" value={Array.isArray(data.booking_partners) ? data.booking_partners.join(', ') : data.booking_partners} icon={Users2} />
              )}
              {!data.spoken_languages?.length && !data.education_level && !data.educational_certifications && !data.booking_partners?.length && (
                <div style={{ fontSize: 14, color: '#64748B', fontStyle: 'italic' }}>No personal information provided</div>
              )}
            </SectionCard>

            {/* Professional Information */}
            {isSkipper && (
              <SectionCard title="Professional Information" colSpan={2}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0">
                  {data.roles && data.roles.length > 0 && (
                    <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                      <Briefcase style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Roles</div>
                        <div className="flex flex-wrap gap-1.5">
                          {data.roles.map((role: string, i: number) => <TagPill key={i}>{role}</TagPill>)}
                        </div>
                      </div>
                    </div>
                  )}
                  {data.years_experience && <InfoField label="Years of Experience" value={data.years_experience} icon={Clock} />}
                  {data.previous_companies && <InfoField label="Previous Companies" value={data.previous_companies} icon={Building2} />}
                  {data.work_locations && data.work_locations.length > 0 && (
                    <InfoField label="Work Locations" value={Array.isArray(data.work_locations) ? data.work_locations.join(', ') : data.work_locations} icon={Navigation} />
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
                  {data.insurance_expiry && <InfoField label="Insurance Expiry" value={new Date(data.insurance_expiry).toLocaleDateString()} icon={Calendar} />}
                </div>
              </SectionCard>
            )}

            {/* Availability */}
            {isSkipper && (
              <SectionCard title="Availability">
                <InfoField
                  label="Available Period"
                  value={availabilityRanges.length ? availabilityRanges.join(', ') : 'No availability set'}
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0">
                  <InfoField label="Skipper License" value={data.skipper_license === 'license-file.pdf' ? 'License uploaded' : data.skipper_license} icon={Ship} />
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
                  {data.teaching_experience !== undefined && (
                    <InfoField label="Teaching Experience" value={data.teaching_experience ? 'Yes' : 'No'} icon={GraduationCap} />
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
            {(data.testimonials || data.professional_bio) && (
              <SectionCard title="Additional">
                {data.professional_bio && <InfoField label="Bio" value={data.professional_bio} icon={User} />}
                {data.testimonials && <InfoField label="Testimonials" value={data.testimonials} icon={MessageSquare} />}
              </SectionCard>
            )}
          </div>

          <p className="mt-4 text-center text-sm text-gray-500">
            This is a shared profile view from BuraCrew.com
          </p>
        </div>
      </div>
    </div>
  );
};

export default SharedProfilePage;
