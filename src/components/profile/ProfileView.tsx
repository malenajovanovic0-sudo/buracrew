import { getMockCharterTripDefaults, MOCK_SKIPPER_BY_ID, mockCharterBookings, mockCharterTrips, mockSkipperReviewsByBuraId } from '@/components/dashboard/mockDemoBookings';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarPicker } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { vesselExperience } from '@/data/profileSetupData';
import { useIsMobile } from '@/hooks/use-mobile';
import { createBookingRequest, createCharterTrip, deleteCancelledBookingForTrip, getCharterTripBookingDefaults, getCharterTrips, isSkipperAlreadyBooked, saveSearchFiltersForTrip, type CharterTrip } from '@/integrations/supabase/util/charter';
import { getSkipperDocumentsForCharter, getSkipperReviews, getUploadedFiles, type SkipperReview } from '@/integrations/supabase/util/skipper';
import { cn } from '@/lib/utils';
import type { UserPreferences } from '@/types';
import { format } from 'date-fns';
import {
  Anchor,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarIcon,
  Clock,
  CreditCard,
  FileCheck,
  GraduationCap,
  Info,
  Languages,
  Lock,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Search,
  Shield,
  Ship,
  Star,
  User,
  Users2,
  X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface ProfileViewProps {
  data: any;
  photoUrl: string | null;
  hasInsuranceFile: boolean;
  lastUpdated?: string | Date;
  availabilityRanges?: string[];
  isMockData?: boolean;
  onBackToSearch?: () => void;
  hideBookButton?: boolean;
}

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
    : typeof v === 'string'
      ? v
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      : [];

const safeArray = (v: unknown): any[] => (Array.isArray(v) ? v : []);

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

const ProfileView = ({
  data,
  photoUrl,
  hasInsuranceFile,
  lastUpdated,
  availabilityRanges = [],
  isMockData = false,
  onBackToSearch,
  hideBookButton = false,
}: ProfileViewProps) => {
  const role = String(data.role || '').toLowerCase();
  const isCrew = !!role; // any role
  const otherCerts = toArray(data.other_certifications);
  const otherLicenses = toArray(data.other_licenses);
  const vesselExp = safeArray(data.vessel_experience);
  const [bookOpen, setBookOpen] = useState(false);
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<SkipperReview[]>([]);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [vesselOpen, setVesselOpen] = useState(false);
  const [vesselSearch, setVesselSearch] = useState('');
  const filteredVesselTypes = vesselSearch
    ? vesselExperience.filter((v) => v.toLowerCase().includes(vesselSearch.toLowerCase()))
    : vesselExperience;
  const [existingTrips, setExistingTrips] = useState<CharterTrip[]>([]);
  const [documents, setDocuments] = useState<{ type: string; label: string; url: string }[]>([]);
  const [docsUnlocked, setDocsUnlocked] = useState(false);
  const [docsCompleted, setDocsCompleted] = useState(false);
  const [docsLoading, setDocsLoading] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState<string>('new');
  const [insuranceFileExists, setInsuranceFileExists] = useState(false);
  const buraId =
    data.BURA_ID ?? data.bura_id ?? data.buraId ?? data.crewId ?? data.crew_id;
  const location = useLocation() as {
    state?: { bookingStatus?: string; skipperUserId?: string; from?: string };
  };
  const { user } = useAuth();
  const isCharter = user?.role === 'charter';

  useEffect(() => {
    if (!isCharter || !data?.id) return;
    if (isMockData) {
      setReviews(mockSkipperReviewsByBuraId[data.BURA_ID] ?? []);
      return;
    }
    getSkipperReviews(data.id).then(setReviews);
  }, [isCharter, data?.id, data?.BURA_ID, isMockData]);

  useEffect(() => {
    if (!data?.id) return;
    getUploadedFiles(data.id).then((files) => {
      setInsuranceFileExists(!!files?.some((f: any) => f.name.startsWith('insurance.')));
    });
  }, [data?.id]);

  const SAMPLE_DOCUMENTS = [
    { type: 'proof_of_id',      label: 'Proof of ID',         url: '/sample-docs/sample-proof-of-id.svg' },
    { type: 'proof_of_id_back', label: 'Proof of ID (Back)',  url: '/sample-docs/sample-proof-of-id-back.svg' },
    { type: 'license',          label: 'License',             url: '/sample-docs/sample-license.svg' },
    { type: 'insurance',        label: 'Insurance',           url: '/sample-docs/sample-insurance.svg' },
    { type: 'logbook',          label: 'Logbook',             url: '/sample-docs/sample-logbook.svg' },
    { type: 'testimonial',      label: 'Testimonial',         url: '/sample-docs/sample-testimonial.svg' },
  ];

  useEffect(() => {
    if (!isCharter) return;

    if (isMockData) {
      // Find UUID for this mock skipper by BURA_ID
      const mockEntry = Object.entries(MOCK_SKIPPER_BY_ID).find(
        ([, crew]) => crew.BURA_ID === data.BURA_ID
      );
      if (!mockEntry) return;
      const mockSkipperUUID = mockEntry[0];
      const mockBooking = mockCharterBookings.find(
        (b) => b.skipper_id === mockSkipperUUID && ['confirmed', 'active', 'completed'].includes(b.status)
      );
      if (!mockBooking) return;
      const isCompleted = mockBooking.status === 'completed' ||
        (mockBooking.status === 'confirmed' && mockBooking.end_date && new Date() > new Date(mockBooking.end_date));
      if (isCompleted) {
        setDocsCompleted(true);
      } else {
        setDocsUnlocked(true);
        setDocuments(SAMPLE_DOCUMENTS);
      }
      return;
    }

    if (!user?.id || !data?.id) return;

    const navStatus = String(location.state?.bookingStatus || '').toLowerCase();

    if (navStatus === 'completed') {
      setDocsCompleted(true);
      return;
    }

    if (['confirmed', 'active'].includes(navStatus)) {
      setDocsUnlocked(true);
      setDocsLoading(true);
      getSkipperDocumentsForCharter(data.id).then((docs) => {
        setDocuments(docs);
        setDocsLoading(false);
      });
      return;
    }

    // No booking state in navigation — keep documents locked (same as contact info)
  }, [isCharter, data?.id, data?.BURA_ID, isMockData, user?.id]);

  useEffect(() => {
    if (!bookOpen || !isCharter || !user?.id) return;

    // Check if the charter arrived here via "Find skippers now" if so, we have
    // a trip ID saved that tells us which trip to auto-select in the booking form.
    const pendingTripId = (() => {
      try { return sessionStorage.getItem("book-other-skippers-trip-id"); } catch { return null; }
    })();

    const loadTrips = isMockData
      ? Promise.resolve(mockCharterTrips)
      : getCharterTrips(user.id);

    loadTrips.then(async (trips) => {
      setExistingTrips(trips);
      if (pendingTripId) {
        const match = trips.find((t) => String(t.id) === pendingTripId);
        if (match) {
          setSelectedTripId(String(match.id));
          applyTripToForm(match);
          const defaults = isMockData
            ? getMockCharterTripDefaults(match.id)
            : await getCharterTripBookingDefaults(match.id);
          setBooking((prev) => ({
            ...prev,
            boatLength: defaults.boat_length != null ? String(defaults.boat_length) : prev.boatLength,
            guestContactInfo: defaults.guest_contact_info ?? prev.guestContactInfo,
            note: defaults.optional_note ?? prev.note,
          }));
          // Clean up so the trip doesn't get auto-selected again next time they open the form
          try { sessionStorage.removeItem("book-other-skippers-trip-id"); } catch { /* ignore */ }
          return;
        }
      }
      setSelectedTripId('new');
    });
  }, [bookOpen, isCharter, user?.id, isMockData]);

  const mapBoatType = (raw: string | null | undefined): string => {
    if (!raw) return '';
    const v = raw.toLowerCase();
    const direct = vesselExperience.find((opt) => opt.toLowerCase() === v);
    if (direct) return direct;
    if (v.includes('catamaran')) return 'Catamaran under 50 feet';
    if (v.includes('motor') || v.includes('superyacht')) return 'Motor yacht under 40 feet';
    if (v.includes('sail') || v.includes('yacht')) return 'Sail boat under 50 feet';
    return 'Other';
  };

  const applyTripToForm = (trip: CharterTrip) => {
    setBooking((prev) => ({
      ...prev,
      vesselName: trip.vessel_name ?? '',
      boatType: mapBoatType(trip.boat_type),
      budget: trip.budget != null ? String(trip.budget) : '',
      dateStart: trip.start_date ?? '',
      dateEnd: trip.end_date ?? '',
      startMarina: trip.start_marina ?? '',
      endMarina: trip.end_marina ?? '',
      guests: trip.guests != null ? String(trip.guests) : '',
    }));
  };
  const cameFromBookings = location.state?.from === "bookings";
  const shouldHideBookButton = hideBookButton || cameFromBookings || !isCharter;

  const ACCEPTED_STATUSES = new Set(['confirmed', 'active', 'completed']);

  // Primary source: status passed from BookingsList navigation
  const bookingAccepted = ACCEPTED_STATUSES.has(
    String(location.state?.bookingStatus || '').toLowerCase()
  );

  const [booking, setBooking] = useState(() => {
    // Auto-fill from search filters if available
    let savedFilters: any = null;
    try {
      const raw = sessionStorage.getItem('crew-search-filters');
      if (raw) savedFilters = JSON.parse(raw);
    } catch { /* ignore */ }

    const dateFrom = savedFilters?.dateRangeFrom
      ? new Date(savedFilters.dateRangeFrom).toISOString().split('T')[0]
      : '';
    const dateTo = savedFilters?.dateRangeTo
      ? new Date(savedFilters.dateRangeTo).toISOString().split('T')[0]
      : '';

    // Map vessel type filter to boat type field
    const vesselMap: Record<string, string> = {
      'sailing yacht': 'Sailing Yacht',
      'sail boat under 50 feet': 'Sailing Yacht',
      'sail boat over 50 feet': 'Sailing Yacht',
      'catamaran': 'Catamaran',
      'catamaran under 50 feet': 'Catamaran',
      'catamaran over 50 feet': 'Catamaran',
      'motor yacht': 'Motor Yacht',
      'motor yacht under 40 feet': 'Motor Yacht',
      'motor yacht over 40 feet': 'Motor Yacht',
    };
    return {
      vesselName: '',
      boatType: '',
      boatLength: '',
      budget: '',
      dateStart: dateFrom,
      dateEnd: dateTo,
      startMarina: '',
      endMarina: '',
      guests: '',
      guestContactInfo: '', // NEW
      note: '',
      expiryHours: '48',
    };
  });

  const updateBooking = (key: keyof typeof booking, value: string) => {
    setBooking((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();

    const requiredKeys: (keyof typeof booking)[] = [
      'vesselName',
      'boatType',
      'boatLength',
      'budget',
      'dateStart',
      'dateEnd',
      'startMarina',
      'endMarina',
      'guests',
      'guestContactInfo',
    ];

    const missing = requiredKeys.filter((k) => !booking[k]?.trim());
    if (missing.length) {
      toast.error('Please fill out all required fields.');
      return;
    }

    if (isNaN(Number(booking.budget)) || Number(booking.budget) <= 0) {
      toast.error('Please enter the budget as a number only (e.g. 1200).');
      return;
    }

    if (isMockData) {
      toast.success('Booking request sent!');
      setBookOpen(false);
      return;
    }

    const skipperId = String(data.id ?? data.crewId ?? location.state?.skipperUserId ?? '');
    if (!skipperId || !user?.id) {
      setBookOpen(false);
      return;
    }

    const expiryDate = new Date(
      Date.now() + Number(booking.expiryHours) * 60 * 60 * 1000
    ).toISOString();

    try {
      // Duplicate check — only when adding to an existing trip
      if (selectedTripId !== 'new') {
        const alreadyBooked = await isSkipperAlreadyBooked(Number(selectedTripId), skipperId);
        if (alreadyBooked) {
          toast.error('This skipper has already been booked or has declined this trip.');
          return;
        }
      }

      // Clean up any cancelled booking for this skipper+trip before re-booking
      if (selectedTripId !== 'new') {
        await deleteCancelledBookingForTrip(Number(selectedTripId), skipperId);
      }

      let charterTripId: number | undefined;

      if (selectedTripId === 'new') {
        const trip = await createCharterTrip({
          charter_id: user.id,
          vessel_name: booking.vesselName,
          boat_type: booking.boatType,
          start_date: booking.dateStart || null,
          end_date: booking.dateEnd || null,
          start_marina: booking.startMarina || null,
          end_marina: booking.endMarina || null,
          budget: Number(booking.budget) || null,
          guests: Number(booking.guests) || null,
          description: booking.note || null,
        });
        charterTripId = trip.id;
      } else {
        charterTripId = Number(selectedTripId);
      }

      await createBookingRequest({
        charter_id: user.id,
        skipper_id: skipperId,
        charter_trip_id: charterTripId,
        vessel_name: booking.vesselName,
        boat_type: booking.boatType,
        boat_length: Number(booking.boatLength) || undefined,
        budget: Number(booking.budget) || undefined,
        start_date: booking.dateStart,
        end_date: booking.dateEnd,
        starting_marina: booking.startMarina,
        ending_marina: booking.endMarina || undefined,
        guests: Number(booking.guests) || undefined,
        optional_note: booking.note || undefined,
        guest_contact_info: booking.guestContactInfo || undefined,
        expiry_date: expiryDate,
      });
      toast.success('Booking request sent!');

      // Persist search filters so "Find skippers now" can restore them
      if (charterTripId) {
        try {
          const rawFilters = sessionStorage.getItem("crew-search-filters");
          if (rawFilters) {
            await saveSearchFiltersForTrip(charterTripId, user.id, JSON.parse(rawFilters));
          }
        } catch (e) {
          console.error("Failed to save search filters:", e);
        }
      }
    } catch (error) {
      console.error("Booking request error:", error);
      toast.error('Failed to send booking request. Please try again.');
    }

    setBookOpen(false);
  };

  const preferences: UserPreferences = data.preferences
    ? {
      is_smoker:
        data.preferences.is_smoker !== undefined
          ? data.preferences.is_smoker
          : false,
      allows_kids:
        data.preferences.allows_kids !== undefined
          ? data.preferences.allows_kids
          : false,
      allows_pets:
        data.preferences.allows_pets !== undefined
          ? data.preferences.allows_pets
          : false,
      lgbtq_friendly:
        data.preferences.lgbtq_friendly !== undefined
          ? data.preferences.lgbtq_friendly
          : false,
      has_visible_tattoos:
        data.preferences.has_visible_tattoos !== undefined
          ? data.preferences.has_visible_tattoos
          : false,
    }
    : defaultPreferences;

  const isMobile = useIsMobile();

  const displayName = data.name
    ?.split(' ')
    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  const roleLabels = data.roles && data.roles.length > 0
    ? data.roles.map((r: string) => r.charAt(0).toUpperCase() + r.slice(1)).join(' · ')
    : data.role ? data.role.charAt(0).toUpperCase() + data.role.slice(1) : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Hero header ── */}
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
            {data.isPro && (
              <div style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 999, background: '#FFF3CC', border: '1px solid #E8C84A', color: '#A07A10', fontSize: 12, fontWeight: 700 }}>
                <Star style={{ width: 12, height: 12, fill: '#C9A84C', color: '#C9A84C' }} />
                Pro
              </div>
            )}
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22, width: '100%' }}>
              {!shouldHideBookButton && (
                <button
                  onClick={() => setBookOpen(true)}
                  style={{
                    width: '100%',
                    height: 56,
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: 18,
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    boxShadow: '0 4px 16px rgba(59, 130, 246, 0.35)',
                    letterSpacing: '-0.01em',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 6px 24px rgba(59, 130, 246, 0.45)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(59, 130, 246, 0.35)';
                  }}
                >
                  <Ship style={{ width: 20, height: 20 }} />
                  Book This Skipper
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5">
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
                <div className="flex items-center gap-3" style={{ marginBottom: 4, flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.2, color: '#FFFFFF' }}>
                    {displayName}
                  </h1>
                  {data.isPro && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 999, background: '#FFF3CC', border: '1px solid #E8C84A', color: '#A07A10', fontSize: 12, fontWeight: 700 }}>
                      <Star style={{ width: 12, height: 12, fill: '#C9A84C', color: '#C9A84C' }} />
                      Pro
                    </div>
                  )}
                </div>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {!shouldHideBookButton && (
                <button
                  onClick={() => setBookOpen(true)}
                  style={{
                    background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 12,
                    padding: '0 28px',
                    fontWeight: 700,
                    fontSize: 16,
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    height: 50,
                    boxShadow: '0 4px 16px rgba(59, 130, 246, 0.35)',
                    letterSpacing: '-0.01em',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 6px 24px rgba(59, 130, 246, 0.45)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(59, 130, 246, 0.35)';
                  }}
                >
                  <Ship style={{ width: 18, height: 18 }} />
                  Book This Skipper
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Booking Dialog ── */}
      <Dialog open={bookOpen} onOpenChange={setBookOpen}>
              <DialogContent className="sm:max-w-[620px] max-h-[85vh] flex flex-col">
                <DialogHeader>
                  <DialogTitle>Booking request</DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto pl-4 pr-6">
                  <form
                    onSubmit={handleSubmitBooking}
                    className="space-y-5 max-w-[640px] mx-auto"
                  >
                    {/* Trip selector */}
                    {existingTrips.length > 0 && (
                      <div className="space-y-2 pb-4 border-b">
                        <Label htmlFor="tripSelect">Add to existing trip</Label>
                        <Select
                          value={selectedTripId}
                          onValueChange={async (v) => {
                            setSelectedTripId(v);
                            if (v !== 'new') {
                              const trip = existingTrips.find((t) => String(t.id) === v);
                              if (trip) applyTripToForm(trip);
                              const defaults = isMockData
                                ? getMockCharterTripDefaults(Number(v))
                                : await getCharterTripBookingDefaults(Number(v));
                              setBooking((prev) => ({
                                ...prev,
                                boatLength: defaults.boat_length != null ? String(defaults.boat_length) : prev.boatLength,
                                guestContactInfo: defaults.guest_contact_info ?? prev.guestContactInfo,
                                note: defaults.optional_note ?? prev.note,
                              }));
                            }
                          }}
                        >
                          <SelectTrigger id="tripSelect" className="rounded-xl w-full border-2 border-gray-300">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new">New trip</SelectItem>
                            {existingTrips.map((t) => (
                              <SelectItem key={t.id} value={String(t.id)}>
                                {t.vessel_name || 'Unnamed vessel'} · {t.start_date} → {t.end_date}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {selectedTripId !== 'new' && (
                          <p className="text-xs text-muted-foreground">
                            Trip details auto-filled. You can still adjust them below.
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                      {/* Row 1 */}
                      <div className="space-y-2">
                        <Label htmlFor="vesselName">Vessel name <span className="text-red-500">*</span></Label>
                        <Input
                          className="rounded-xl w-full max-w-full"
                          id="vesselName"
                          value={booking.vesselName}
                          onChange={(e) => updateBooking("vesselName", e.target.value)}
                          placeholder="e.g. Sea Breeze"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="boatType">Boat type <span className="text-red-500">*</span></Label>
                        <Popover open={vesselOpen} onOpenChange={setVesselOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              id="boatType"
                              type="button"
                              variant="outline"
                              role="combobox"
                              aria-expanded={vesselOpen}
                              className="w-full justify-between rounded-xl border-2 border-gray-300 bg-white h-10 px-3 text-sm font-normal"
                            >
                              <span className={cn(!booking.boatType && 'text-muted-foreground')}>
                                {booking.boatType || 'Select vessel type...'}
                              </span>
                              <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-white shadow-lg border" align="start">
                            <Input
                              placeholder="Search vessel type..."
                              className="border-0 focus-visible:ring-0"
                              value={vesselSearch}
                              onChange={(e) => setVesselSearch(e.target.value)}
                            />
                            <div className="max-h-64 overflow-y-auto">
                              {filteredVesselTypes.length === 0 ? (
                                <div className="py-6 text-center text-sm">No vessel type found.</div>
                              ) : (
                                filteredVesselTypes.map((type) => {
                                  const isSelected = booking.boatType === type;
                                  return (
                                    <div
                                      key={type}
                                      className={cn(
                                        'flex cursor-pointer items-center px-3 py-2 hover:bg-muted',
                                        isSelected && 'bg-ocean-50 font-medium'
                                      )}
                                      onClick={() => {
                                        updateBooking('boatType', isSelected ? '' : type);
                                        setVesselOpen(false);
                                      }}
                                    >
                                      <span className={cn('mr-2 text-xs', isSelected ? 'opacity-100' : 'opacity-0')}>✓</span>
                                      {type}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                      {/* Row 2 */}
                      <div className="space-y-2">
                        <Label htmlFor="boatLength">Boat length (ft) <span className="text-red-500">*</span></Label>
                        <Input
                          className="rounded-xl w-full max-w-full"
                          id="boatLength"
                          type="number"
                          min={1}
                          value={booking.boatLength}
                          onChange={(e) => updateBooking("boatLength", e.target.value)}
                          placeholder="e.g. 45"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="budget">Budget <span className="text-red-500">*</span></Label>
                        <div className="flex rounded-xl border-2 border-gray-300 overflow-hidden focus-within:ring-1 focus-within:ring-ring">
                          <span className="flex items-center px-3 bg-muted text-muted-foreground text-sm border-r border-gray-300">€</span>
                          <input
                            className="flex-1 px-3 py-2 text-sm bg-background outline-none"
                            id="budget"
                            type="number"
                            min={1}
                            value={booking.budget}
                            onChange={(e) => updateBooking("budget", e.target.value)}
                            placeholder="e.g. 1200"
                            required
                          />
                        </div>
                      </div>

                      {/* Row 3 */}
                      <div className="space-y-2">
                        <Label>Start date <span className="text-red-500">*</span></Label>
                        <div className="relative">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                className={cn(
                                  'w-full justify-start rounded-xl border-2 border-gray-300 bg-white h-10 px-3 text-sm font-normal',
                                  booking.dateStart && 'pr-9',
                                  !booking.dateStart && 'text-muted-foreground'
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {booking.dateStart
                                  ? format(new Date(booking.dateStart), 'LLL dd, y')
                                  : <span>Select start date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-white shadow-lg" align="start" side="bottom" avoidCollisions={false}>
                              <CalendarPicker
                                initialFocus
                                mode="single"
                                defaultMonth={booking.dateStart ? new Date(booking.dateStart) : undefined}
                                selected={booking.dateStart ? new Date(booking.dateStart) : undefined}
                                onSelect={(date) => {
                                  updateBooking('dateStart', date ? format(date, 'yyyy-MM-dd') : '');
                                }}
                                className="pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                          {booking.dateStart && (
                            <button
                              type="button"
                              className="absolute right-[1px] top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-muted text-muted-foreground"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateBooking('dateStart', '');
                              }}
                              aria-label="Clear start date"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>End date <span className="text-red-500">*</span></Label>
                        <div className="relative">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                className={cn(
                                  'w-full justify-start rounded-xl border-2 border-gray-300 bg-white h-10 px-3 text-sm font-normal',
                                  booking.dateEnd && 'pr-9',
                                  !booking.dateEnd && 'text-muted-foreground'
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {booking.dateEnd
                                  ? format(new Date(booking.dateEnd), 'LLL dd, y')
                                  : <span>Select end date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-white shadow-lg" align="start" side="bottom" avoidCollisions={false}>
                              <CalendarPicker
                                initialFocus
                                mode="single"
                                defaultMonth={booking.dateEnd ? new Date(booking.dateEnd) : (booking.dateStart ? new Date(booking.dateStart) : undefined)}
                                selected={booking.dateEnd ? new Date(booking.dateEnd) : undefined}
                                disabled={booking.dateStart ? { before: new Date(booking.dateStart) } : undefined}
                                onSelect={(date) => {
                                  updateBooking('dateEnd', date ? format(date, 'yyyy-MM-dd') : '');
                                }}
                                className="pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                          {booking.dateEnd && (
                            <button
                              type="button"
                              className="absolute right-[1px] top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-muted text-muted-foreground"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateBooking('dateEnd', '');
                              }}
                              aria-label="Clear end date"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="guests">Number of guests <span className="text-red-500">*</span></Label>
                        <Input
                          className="rounded-xl w-full max-w-full"
                          id="guests"
                          type="number"
                          min={1}
                          value={booking.guests}
                          onChange={(e) => updateBooking("guests", e.target.value)}
                          placeholder="e.g. 6"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="startMarina">Starting marina <span className="text-red-500">*</span></Label>
                        <Input
                          className="rounded-xl w-full max-w-full"
                          id="startMarina"
                          value={booking.startMarina}
                          onChange={(e) => updateBooking("startMarina", e.target.value)}
                          placeholder="e.g. Palma Marina"
                          required
                        />
                      </div>

                      {/* Row 5 */}
                      <div className="space-y-2">
                        <Label htmlFor="endMarina">Ending marina <span className="text-red-500">*</span></Label>
                        <Input
                          className="rounded-xl w-full max-w-full"
                          id="endMarina"
                          value={booking.endMarina}
                          onChange={(e) => updateBooking("endMarina", e.target.value)}
                          placeholder="e.g. Ibiza Magna"
                          required
                        />
                      </div>

                      {/* Request expiry */}
                      <div className="space-y-2">
                        <Label htmlFor="expiryHours">Request expires in <span className="text-red-500">*</span></Label>
                        <Select
                          value={booking.expiryHours}
                          onValueChange={(v) => updateBooking("expiryHours", v)}
                        >
                          <SelectTrigger id="expiryHours" className="rounded-xl w-full border-2 border-gray-300">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="12">12 hours</SelectItem>
                            <SelectItem value="24">24 hours</SelectItem>
                            <SelectItem value="48">48 hours</SelectItem>
                            <SelectItem value="72">72 hours</SelectItem>
                            <SelectItem value="168">1 week</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {/* Guest contact info */}
                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="guestContactInfo">Guest contact info <span className="text-red-500">*</span></Label>
                        <Textarea
                          id="guestContactInfo"
                          value={booking.guestContactInfo}
                          onChange={(e) => updateBooking("guestContactInfo", e.target.value)}
                          placeholder={"e.g. WhatsApp: +44 7xxx xxx xxx\nEmail: guest@example.com"}
                          rows={4}
                          className="border-2 border-gray-300 rounded-xl"
                        />
                        <p className="text-xs text-muted-foreground">
                          Hidden from the skipper until the booking is completed.
                        </p>
                      </div>

                      {/* Optional note */}
                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="note">Optional note</Label>
                        <Textarea
                          id="note"
                          value={booking.note}
                          onChange={(e) => updateBooking("note", e.target.value)}
                          placeholder="Any extra info for the skipper (optional)"
                          rows={4}
                          className="border-2 border-gray-300 rounded-xl"
                        />
                      </div>
                    </div>

                    <DialogFooter className="gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setBookOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">Send request</Button>
                    </DialogFooter>
                  </form>
                </div>
              </DialogContent>
            </Dialog>


      {/* ── Section grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: 24 }}>

        {/* Basic Info */}
        <SectionCard title="Basic Info">
          <InfoField label="Full Name" value={displayName} icon={User} />
          <InfoField label="Place of Birth" value={[data.city_of_birth, data.country_of_birth].filter(Boolean).join(', ') || undefined} icon={MapPin} />
          <InfoField label="Passport / ID Number" value={data.passport_id_number} icon={CreditCard} />
        </SectionCard>

        {/* Contact Information */}
        <SectionCard title="Contact Information">
          {bookingAccepted ? (
            <>
              <InfoField label="Address" value={[data.street_address, data.city, data.country_of_residence].filter(Boolean).join(', ') || undefined} icon={MapPin} />
              <InfoField label="Phone Number" value={data.phone_number} icon={Phone} />
              {data.whatsapp_number && (
                <>
                  <InfoField label="WhatsApp" value={data.whatsapp_number} icon={MessageSquare} />
                  <Button
                    variant="default"
                    size="sm"
                    className="bg-[#25D366] hover:bg-[#128C7E] text-white flex items-center gap-2 mt-1"
                    onClick={() => {
                      const number = String(data.whatsapp_number).replace(/[^\d]/g, '');
                      window.open(`https://wa.me/${number}`, '_blank', 'noopener,noreferrer');
                    }}
                  >
                    Send Message
                  </Button>
                </>
              )}
            </>
          ) : (
            <div className="rounded-2xl border bg-muted/30 p-4">
              <div className="flex items-start gap-3">
                <Info style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: '#111827', marginBottom: 4 }}>Contact Information Hidden</div>
                  <div style={{ fontSize: 13, color: '#64748B' }}>Contact information will be shared once the skipper has accepted the booking request.</div>
                </div>
              </div>
            </div>
          )}
        </SectionCard>

        {/* Personal */}
        <SectionCard title="Personal">
          {data.spoken_languages && data.spoken_languages.length > 0 && (
            <InfoField label="Languages Spoken" value={Array.isArray(data.spoken_languages) ? data.spoken_languages.join(', ') : data.spoken_languages} icon={Languages} />
          )}
          {data.education_level && <InfoField label="Education Level" value={data.education_level} icon={GraduationCap} />}
          {data.educational_certifications && <InfoField label="Educational Certifications" value={data.educational_certifications} icon={FileCheck} />}
          {data.booking_partners && data.booking_partners.length > 0 && (
            <InfoField label="Booking Partners" value={data.booking_partners.join(', ')} icon={Users2} />
          )}
          {!data.spoken_languages?.length && !data.education_level && !data.educational_certifications && !data.booking_partners?.length && (
            <div style={{ fontSize: 14, color: '#64748B', fontStyle: 'italic' }}>No personal information provided</div>
          )}
        </SectionCard>

        {/* Professional Information */}
        {isCrew && (
          <SectionCard title="Professional Information" colSpan={2}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0">
              {data.roles && data.roles.length > 0 && (
                <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                  <Briefcase style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Roles</div>
                    <div className="flex flex-wrap gap-1.5">
                      {data.roles.map((role: string, i: number) => <TagPill key={i}>{role.charAt(0).toUpperCase() + role.slice(1)}</TagPill>)}
                    </div>
                  </div>
                </div>
              )}
              {data.years_experience && <InfoField label="Years of Experience" value={data.years_experience} icon={Clock} />}
              {data.previous_companies && <InfoField label="Previous Companies" value={data.previous_companies} icon={Building2} />}
              {data.work_locations && data.work_locations.length > 0 && (
                <InfoField label="Work Locations" value={Array.isArray(data.work_locations) ? data.work_locations.join(', ') : data.work_locations} icon={Navigation} />
              )}
              {(() => {
                const isInsured = insuranceFileExists && !!data.insurance_expiry && new Date(data.insurance_expiry) > new Date();
                return (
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
                );
              })()}
              {data.insurance_expiry && <InfoField label="Insurance Expiry" value={new Date(data.insurance_expiry).toLocaleDateString()} icon={Calendar} />}
            </div>
          </SectionCard>
        )}

        {/* Availability */}
        {isCrew && (
          <SectionCard title="Availability">
            <InfoField
              label="Available Period"
              value={availabilityRanges.length ? availabilityRanges.join(', ') : 'No availability set'}
              icon={Calendar}
            />
          </SectionCard>
        )}

        {/* Logbook */}
        {isCrew && data.id && (
          <SectionCard title="Logbook">
            <div className="flex flex-col items-center text-center" style={{ padding: '8px 0' }}>
              <div style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 14,
              }}>
                <BookOpen style={{ width: 24, height: 24, color: '#4F46E5' }} />
              </div>
              <p style={{ fontSize: 14, color: '#64748B', marginBottom: 16, lineHeight: 1.5 }}>
                View recorded voyages, sea miles, and sailing history.
              </p>
              <button
                onClick={() => navigate(`/skipper/${data.id}/logbook`)}
                style={{
                  background: '#0F2A44',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 10,
                  padding: '10px 24px',
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#1A3D5C')}
                onMouseLeave={e => (e.currentTarget.style.background = '#0F2A44')}
              >
                <BookOpen style={{ width: 16, height: 16 }} />
                View Logbook
              </button>
            </div>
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

        {/* Documents */}
        {isCharter && (
          <SectionCard title="Documents">
            {docsLoading ? (
              <p style={{ fontSize: 14, color: '#64748B' }}>Loading documents...</p>
            ) : docsUnlocked ? (
              documents.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {documents.map((doc) => (
                    <a
                      key={doc.type}
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ background: '#F8FAFC', border: '1px solid #E5E7EB', borderRadius: 12, padding: 14, textAlign: 'center', cursor: 'pointer', textDecoration: 'none', transition: 'background 160ms ease', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#EEF2FF')}
                      onMouseLeave={e => (e.currentTarget.style.background = '#F8FAFC')}
                    >
                      <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{doc.label}</div>
                      <div className="flex items-center gap-1.5">
                        <FileCheck style={{ width: 14, height: 14, color: '#059669' }} />
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#059669' }}>View</span>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 14, color: '#64748B', fontStyle: 'italic' }}>This skipper has not uploaded any documents yet.</p>
              )
            ) : (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <Lock style={{ width: 32, height: 32, color: '#94A3B8' }} />
                <p style={{ fontSize: 14, fontWeight: 500, color: '#64748B' }}>Documents are only visible when a skipper accepts a booking request or when a trip is live</p>
              </div>
            )}
          </SectionCard>
        )}

        {/* Licenses */}
        {isCrew && (
          <SectionCard title="Licenses" colSpan={2}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-0">
              <InfoField label="Skipper License" value={data.skipper_license === 'license-file.pdf' ? 'License uploaded' : data.skipper_license} icon={Ship} />
              {vesselExp.length > 0 && (
                <div style={{ marginBottom: 16 }} className="flex items-start gap-2.5">
                  <Anchor style={{ width: 18, height: 18, color: '#64748B', marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Vessel Experience</div>
                    <div className="flex flex-wrap gap-1.5">
                      {vesselExp.map((v: string, i: number) => <TagPill key={i}>{String(v)}</TagPill>)}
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

        {/* Reviews */}
        {isCharter && reviews.length === 0 && (
          <SectionCard title="Charter Reviews" colSpan={2}>
            <div className="flex items-center gap-2" style={{ marginBottom: 8 }}>
              <Star style={{ width: 16, height: 16, color: '#FBBF24' }} />
            </div>
            <p style={{ fontSize: 14, color: '#64748B' }}>No reviews yet.</p>
          </SectionCard>
        )}

        {isCharter && reviews.length > 0 && (() => {
          const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
          const latestReview = reviews[0];
          return (
            <SectionCard title="Charter Reviews" colSpan={2}>
              <div className="flex items-center gap-3" style={{ marginBottom: 16 }}>
                <span style={{ fontSize: 30, fontWeight: 700, color: '#0F172A' }}>{avgRating.toFixed(1)}</span>
                <div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} style={{ width: 16, height: 16, fill: star <= Math.round(avgRating) ? '#FBBF24' : 'none', color: star <= Math.round(avgRating) ? '#FBBF24' : '#94A3B8' }} />
                    ))}
                  </div>
                  <p style={{ fontSize: 12, color: '#64748B' }}>{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
                </div>
              </div>
              {latestReview.review && (
                <p style={{ fontSize: 14, color: '#64748B', fontStyle: 'italic', marginBottom: 12 }}>"{latestReview.review}"</p>
              )}
              {showAllReviews && reviews.slice(1).map((r) => (
                <div key={r.id} style={{ borderTop: '1px solid #E5E7EB', paddingTop: 16, marginTop: 12 }}>
                  <div className="flex items-center gap-2" style={{ marginBottom: 6 }}>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} style={{ width: 14, height: 14, fill: star <= r.rating ? '#FBBF24' : 'none', color: star <= r.rating ? '#FBBF24' : '#94A3B8' }} />
                      ))}
                    </div>
                    <span style={{ fontSize: 12, color: '#64748B' }}>{new Date(r.created_at).toLocaleDateString('en-GB')}</span>
                  </div>
                  {r.review && <p style={{ fontSize: 14, color: '#64748B', fontStyle: 'italic' }}>"{r.review}"</p>}
                </div>
              ))}
              {reviews.length > 1 && (
                <button
                  onClick={() => setShowAllReviews((v) => !v)}
                  style={{ fontSize: 14, color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer', marginTop: 12, padding: 0 }}
                >
                  {showAllReviews ? 'Show less' : `See all ${reviews.length} reviews`}
                </button>
              )}
            </SectionCard>
          );
        })()}

      </div>
    </div>
  );
};

export default ProfileView;