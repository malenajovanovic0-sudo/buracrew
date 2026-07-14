import BasicInfoStep from '@/components/guest-form/BasicInfoStep';
import ExperienceStep from '@/components/guest-form/ExperienceStep';
import GuestFormIntro from '@/components/guest-form/GuestFormIntro';
import PreferencesStep from '@/components/guest-form/PreferencesStep';
import SubmissionStep from '@/components/guest-form/SubmissionStep';
import { useToast } from '@/hooks/use-toast';
import { Anchor } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const STEPS = {
  INTRO: 0,
  BASIC_INFO: 1,
  PREFERENCES: 2,
  EXPERIENCE: 3,
  SUBMISSION: 4,
};

export interface GuestFormData {
  name: string;
  email: string;
  phone: string;
  travelDates: { from: Date | undefined; to: Date | undefined };
  partySize: number;
  kidsCount: number;
  hasPets: boolean;
  preferredLanguages: string[];
  dietaryRestrictions: string[];
  specialRequests: string;
  tripPurpose: string;
  previousSailingExperience: string;
  comfortLevel: number;
  preferredActivities: string[];
}

const GuestPreferenceForm = () => {
  const { formId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(STEPS.INTRO);
  const [formData, setFormData] = useState<GuestFormData>({
    name: '',
    email: '',
    phone: '',
    travelDates: { from: undefined, to: undefined },
    partySize: 2,
    kidsCount: 0,
    hasPets: false,
    preferredLanguages: [],
    dietaryRestrictions: [],
    specialRequests: '',
    tripPurpose: '',
    previousSailingExperience: 'none',
    comfortLevel: 3,
    preferredActivities: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkFormValidity = async () => {
      if (!formId || formId === ':formId') {
        navigate('/guest-form/preview', { replace: true });
        return;
      }
      // Preview mode: skip DB check so we can view/edit the form
      if (formId === 'preview') {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('guest_forms')
          .select('status, name')
          .eq('public_link_id', formId)
          .maybeSingle();

        if (error || !data) {
          navigate('/guest-form/preview', { replace: true });
          return;
        }
      } catch (error) {
        console.error("Error checking form:", error);
        navigate('/guest-form/preview', { replace: true });
      } finally {
        setLoading(false);
      }
    };
    checkFormValidity();
  }, [formId, navigate, toast]);

  const updateFormData = (data: Partial<GuestFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const nextStep = () => {
    setCurrentStep((prev) => prev + 1);
    window.scrollTo(0, 0);
  };

  const prevStep = () => {
    setCurrentStep((prev) => prev - 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async () => {
    try {
      if (!formId) throw new Error("No form ID found");
      const startDate = formData.travelDates.from ? formData.travelDates.from.toISOString().split('T')[0] : null;
      const endDate = formData.travelDates.to ? formData.travelDates.to.toISOString().split('T')[0] : null;

      const { error } = await supabase
        .from('guest_forms')
        .update({
          guest_name: formData.name,
          guest_email: formData.email,
          guest_phone: formData.phone,
          start_date: startDate,
          end_date: endDate,
          party_size: formData.partySize,
          kids_count: formData.kidsCount,
          has_pets: formData.hasPets,
          preferred_languages: formData.preferredLanguages,
          dietary_restrictions: formData.dietaryRestrictions,
          special_requests: formData.specialRequests,
          trip_purpose: formData.tripPurpose,
          sailing_experience: formData.previousSailingExperience,
          comfort_level: formData.comfortLevel,
          preferred_activities: formData.preferredActivities,
          status: true,
        })
        .eq('public_link_id', formId);

      if (error) throw error;
      toast({ title: 'Form Submitted Successfully', description: 'Thank you! Your preferences have been recorded.' });
      nextStep();
    } catch (error) {
      console.error('Error submitting form:', error);
      toast({ title: 'Submission Failed', description: 'There was a problem submitting your preferences. Please try again.', variant: 'destructive' });
    }
  };

  const totalSteps = 3;
  const activeStep = currentStep > 0 && currentStep < STEPS.SUBMISSION ? currentStep : 0;

  const renderStep = () => {
    switch (currentStep) {
      case STEPS.INTRO:
        return <GuestFormIntro onContinue={nextStep} />;
      case STEPS.BASIC_INFO:
        return <BasicInfoStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />;
      case STEPS.PREFERENCES:
        return <PreferencesStep formData={formData} updateFormData={updateFormData} onNext={nextStep} onBack={prevStep} />;
      case STEPS.EXPERIENCE:
        return <ExperienceStep formData={formData} updateFormData={updateFormData} onNext={handleSubmit} onBack={prevStep} />;
      case STEPS.SUBMISSION:
        return <SubmissionStep />;
      default:
        return <GuestFormIntro onContinue={nextStep} />;
    }
  };

  /* Step dots for progress */
  const StepDots = () => (
    <div className="flex items-center gap-2">
      {[1, 2, 3].map((s) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className="h-2.5 w-2.5 rounded-full transition-all duration-300"
            style={{
              background: s <= activeStep
                ? 'linear-gradient(135deg, #1E4F7A, #2D6CA3)'
                : s === activeStep + 1
                  ? 'rgba(45,108,163,0.25)'
                  : 'rgba(11,31,53,0.08)',
              boxShadow: s === activeStep ? '0 0 0 4px rgba(45,108,163,0.15)' : 'none',
              transform: s === activeStep ? 'scale(1.3)' : 'scale(1)',
            }}
          />
          {s < 3 && (
            <div
              className="h-[2px] w-6 rounded-full transition-all duration-300"
              style={{
                background: s < activeStep
                  ? 'linear-gradient(90deg, #1E4F7A, #2D6CA3)'
                  : 'rgba(11,31,53,0.08)',
              }}
            />
          )}
        </div>
      ))}
      <span className="ml-2 text-xs font-medium" style={{ color: '#5D738A' }}>
        Step {activeStep} of {totalSteps}
      </span>
    </div>
  );

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: 'linear-gradient(180deg, #F0F5FB 0%, #E4ECF5 50%, #F5F9FF 100%)',
      }}
    >
      {/* Header */}
      <header
        className="py-4 px-6 border-b backdrop-blur-sm"
        style={{
          background: 'rgba(255,255,255,0.85)',
          borderColor: 'rgba(11,31,53,0.06)',
        }}
      >
        <div className="max-w-[920px] mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <span className="text-lg font-bold tracking-tight" style={{ color: '#0B1F35' }}>BuraCrew</span>
          </div>
          {activeStep > 0 && <StepDots />}
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 py-12 px-4 sm:px-6">
        <div className="max-w-[920px] mx-auto">
          {renderStep()}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-5 border-t" style={{ background: 'rgba(255,255,255,0.7)', borderColor: 'rgba(11,31,53,0.06)' }}>
        <div className="max-w-[920px] mx-auto text-center text-xs" style={{ color: '#8A9BB5' }}>
          <p>© 2026 BuraCrew. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default GuestPreferenceForm;
