import { MOCK_SKIPPER_BY_BURA_ID } from '@/components/dashboard/mockDemoBookings';
import ProfileView from '@/components/profile/ProfileView';
import { Button } from '@/components/ui/button';
import { getPublicSkipperProfileByBuraId, getUploadedFiles } from '@/integrations/supabase/util/skipper';
import { ArrowLeft, CalendarX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const SkipperProfilePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const fromBookings = searchParams.get('from') === 'bookings' || location.state?.from === 'bookings';
  const unavailabilityWarning = location.state?.unavailabilityWarning as string | undefined;
  const [profile, setProfile] = useState<any>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isMock, setIsMock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showBackButton, setShowBackButton] = useState(true);
  const [hasInsuranceFile, setHasInsuranceFile] = useState(false);

useEffect(() => {
  if (!id) {
    setLoading(false);
    return;
  }

  const fetchProfile = async () => {
    setLoading(true);

    // Check mock skippers first (avoids unnecessary Supabase round-trip)
    const mock = MOCK_SKIPPER_BY_BURA_ID[id];
    if (mock) {
      setProfile(mock);
      setPhotoUrl(mock.avatar);
      setIsMock(true);
      setLoading(false);
      return;
    }
    

    const { profile, photoUrl } = await getPublicSkipperProfileByBuraId(id);

    setProfile(profile);
    setPhotoUrl(photoUrl);

    if (profile?.id) {
      const files = await getUploadedFiles(profile.id);
      setHasInsuranceFile(!!files?.some((f: any) => f.name.startsWith('insurance.')));
    }

    setLoading(false);
  };

  fetchProfile();
}, [id]);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setShowBackButton(false);
      } else {
        setShowBackButton(true);
      }
      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-2xl font-bold">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-red-600">Profile Not Found</h1>
          <p className="mt-2 text-gray-600">
            The requested crew member could not be found.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>{`${profile.name || 'Skipper'} — Verified Skipper on BuraCrew`}</title>
        <meta name="description" content={`View ${profile.name || 'this skipper'}'s licenses, experience and availability on BuraCrew. Book verified maritime crew for your next charter.`} />
        <link rel="canonical" href={`https://buracrew.lovable.app/skipper/${id}`} />
        <meta property="og:title" content={`${profile.name || 'Skipper'} on BuraCrew`} />
        <meta property="og:description" content={`Verified skipper profile — licenses, experience and availability.`} />
        <meta property="og:url" content={`https://buracrew.lovable.app/skipper/${id}`} />
        <meta property="og:type" content="profile" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          mainEntity: {
            "@type": "Person",
            name: profile.name,
            jobTitle: profile.role || 'Skipper',
          },
        })}</script>
      </Helmet>
      <div className="relative min-h-screen bg-gray-50">
        <div className="container mx-auto pt-6 py-4 md:py-6 space-y-4 md:space-y-6 px-4 md:px-6">
          <div
            className={`
    sticky top-4 z-50 w-fit
    transition-all duration-300
    ${showBackButton
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 -translate-y-2 pointer-events-none'
              }
  `}
          >
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              className="bg-white/95 backdrop-blur shadow-sm"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {fromBookings ? 'Back' : 'Back to Search'}
            </Button>
          </div>

          {unavailabilityWarning && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3.5 flex items-center gap-3 shadow-sm">
              <CalendarX className="h-5 w-5 shrink-0 text-amber-500" />
              <p className="text-amber-800 text-sm font-medium">{unavailabilityWarning}</p>
            </div>
          )}

          <ProfileView
            data={profile}
            photoUrl={photoUrl}
            hasInsuranceFile={hasInsuranceFile}
            isMockData={isMock}
            availabilityRanges={[profile.availability]}
            hideBookButton={fromBookings}
          />
        </div>
      </div>
    </div>
  );
};

export default SkipperProfilePage;
