import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { GuestFormData } from "@/pages/GuestPreferenceForm";

interface PreferencesStepProps {
  formData: GuestFormData;
  updateFormData: (data: Partial<GuestFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const premiumCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid rgba(11,31,53,0.06)',
  borderRadius: 20,
  boxShadow: '0px 25px 65px rgba(11,31,53,0.10), 0px 4px 12px rgba(11,31,53,0.04)',
  padding: '36px',
  maxWidth: 920,
};

const tripPurposes = [
  { value: "Relaxation", desc: "Unwind on calm waters" },
  { value: "Adventure", desc: "Thrilling sailing routes" },
  { value: "Family Vacation", desc: "Fun for all ages" },
  { value: "Romantic Getaway", desc: "Intimate escape for two" },
  { value: "Group Party", desc: "Celebrate with friends" },
  { value: "Business/Team Building", desc: "Work meets water" },
];

const languages = ["English", "French", "Spanish", "Italian", "German", "Greek", "Croatian"];
const dietaryOptions = ["Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "Allergies", "No Restrictions"];

const PreferencesStep = ({ formData, updateFormData, onNext, onBack }: PreferencesStepProps) => {
  const toggleLanguage = (lang: string) => {
    updateFormData({
      preferredLanguages: formData.preferredLanguages.includes(lang)
        ? formData.preferredLanguages.filter(l => l !== lang)
        : [...formData.preferredLanguages, lang],
    });
  };

  const toggleDietary = (opt: string) => {
    updateFormData({
      dietaryRestrictions: formData.dietaryRestrictions.includes(opt)
        ? formData.dietaryRestrictions.filter(o => o !== opt)
        : [...formData.dietaryRestrictions, opt],
    });
  };

  const validate = () => !!formData.tripPurpose;
  const handleNext = () => { if (validate()) onNext(); };

  const NavButton = ({ variant, onClick, children }: { variant: 'primary' | 'secondary'; onClick: () => void; children: React.ReactNode }) => {
    const isPrimary = variant === 'primary';
    return (
      <button
        onClick={onClick}
        className="inline-flex items-center justify-center cursor-pointer transition-all duration-200"
        style={{
          height: isPrimary ? 52 : 50,
          padding: isPrimary ? '0 32px' : '0 24px',
          borderRadius: 16,
          fontSize: isPrimary ? 15 : 14,
          fontWeight: isPrimary ? 700 : 600,
          letterSpacing: isPrimary ? '-0.01em' : undefined,
          background: isPrimary ? 'linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)' : '#FFFFFF',
          color: isPrimary ? '#FFFFFF' : '#0B1F35',
          border: isPrimary ? 'none' : '1.5px solid rgba(11,31,53,0.12)',
          boxShadow: isPrimary ? '0px 16px 40px rgba(30,79,122,0.20)' : 'none',
        }}
        onMouseEnter={(e) => {
          if (isPrimary) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0px 22px 50px rgba(30,79,122,0.26)'; }
          else { e.currentTarget.style.background = 'rgba(45,108,163,0.03)'; e.currentTarget.style.borderColor = 'rgba(45,108,163,0.25)'; }
        }}
        onMouseLeave={(e) => {
          if (isPrimary) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0px 16px 40px rgba(30,79,122,0.20)'; }
          else { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.borderColor = 'rgba(11,31,53,0.12)'; }
        }}
      >
        {children}
      </button>
    );
  };

  const ChipButton = ({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 transition-all duration-150"
      style={{
        padding: '10px 16px',
        borderRadius: 999,
        fontSize: 13, fontWeight: 600,
        background: selected ? 'rgba(45,108,163,0.12)' : '#FFFFFF',
        border: `1.5px solid ${selected ? 'rgba(45,108,163,0.35)' : 'rgba(11,31,53,0.10)'}`,
        color: selected ? '#1E4F7A' : 'rgba(11,31,53,0.65)',
        cursor: 'pointer',
        boxShadow: selected ? '0px 0px 0px 3px rgba(45,108,163,0.08)' : 'none',
      }}
    >
      {label}
      {selected && <Check className="h-3.5 w-3.5" />}
    </button>
  );

  return (
    <div className="w-full mx-auto animate-fadeIn" style={premiumCardStyle}>
      <h1 className="font-bold tracking-tight" style={{ fontSize: 34, color: '#0B1F35', letterSpacing: '-0.025em' }}>
        Preferences
      </h1>
      <p className="mt-2 mb-2" style={{ fontSize: 15, color: '#6B839B', lineHeight: 1.6, maxWidth: 460 }}>
        Tell us what matters most for your onboard experience.
      </p>
      <div className="mb-9 mt-4" style={{ width: 40, height: 3, borderRadius: 2, background: 'linear-gradient(90deg, #1E4F7A, #2D6CA3)' }} />

      {/* Trip Purpose tiles */}
      <div className="mb-9">
        <label className="block text-sm font-semibold mb-3" style={{ color: '#0B1F35', fontSize: 14 }}>What is the main purpose of your trip?</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {tripPurposes.map((p) => {
            const selected = formData.tripPurpose === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => updateFormData({ tripPurpose: p.value })}
                className="text-left p-5 transition-all duration-200"
                style={{
                  borderRadius: 16,
                  background: selected ? 'rgba(45,108,163,0.07)' : '#FFFFFF',
                  border: `1.5px solid ${selected ? '#2D6CA3' : 'rgba(11,31,53,0.08)'}`,
                  boxShadow: selected
                    ? '0px 0px 0px 3px rgba(45,108,163,0.10), 0px 8px 24px rgba(11,31,53,0.06)'
                    : '0px 4px 14px rgba(11,31,53,0.03)',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => { if (!selected) { e.currentTarget.style.borderColor = 'rgba(45,108,163,0.25)'; e.currentTarget.style.boxShadow = '0px 8px 24px rgba(11,31,53,0.07)'; } }}
                onMouseLeave={(e) => { if (!selected) { e.currentTarget.style.borderColor = 'rgba(11,31,53,0.08)'; e.currentTarget.style.boxShadow = '0px 4px 14px rgba(11,31,53,0.03)'; } }}
              >
                <p className="text-sm font-semibold" style={{ color: selected ? '#1E4F7A' : '#0B1F35' }}>{p.value}</p>
                <p className="text-xs mt-1" style={{ color: '#6B839B' }}>{p.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Languages */}
      <div className="mb-9">
        <label className="block text-sm font-semibold mb-1" style={{ color: '#0B1F35', fontSize: 14 }}>Preferred skipper languages</label>
        <p className="text-xs mb-3" style={{ color: '#6B839B' }}>Select any that apply.</p>
        <div className="flex flex-wrap gap-2">
          {languages.map((lang) => (
            <ChipButton key={lang} label={lang} selected={formData.preferredLanguages.includes(lang)} onClick={() => toggleLanguage(lang)} />
          ))}
        </div>
      </div>

      {/* Dietary */}
      <div className="mb-9">
        <label className="block text-sm font-semibold mb-1" style={{ color: '#0B1F35', fontSize: 14 }}>Dietary requirements</label>
        <p className="text-xs mb-3" style={{ color: '#6B839B' }}>Select any that apply.</p>
        <div className="flex flex-wrap gap-2">
          {dietaryOptions.map((opt) => (
            <ChipButton key={opt} label={opt} selected={formData.dietaryRestrictions.includes(opt)} onClick={() => toggleDietary(opt)} />
          ))}
        </div>
      </div>

      {/* Special requests */}
      <div className="mb-8">
        <label className="block text-sm font-semibold mb-1" style={{ color: '#0B1F35', fontSize: 14 }}>Special requests</label>
        <p className="text-xs mb-2" style={{ color: '#6B839B' }}>Birthdays, itinerary preferences, mobility needs, anything important.</p>
        <Textarea
          value={formData.specialRequests}
          onChange={(e) => updateFormData({ specialRequests: e.target.value })}
          placeholder="Tell us anything we should know..."
          className="min-h-[110px] text-sm"
          style={{
            borderRadius: 14,
            border: '1.5px solid rgba(11,31,53,0.12)',
            padding: '14px 16px',
            fontSize: 14,
          }}
        />
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-7" style={{ borderTop: '1px solid rgba(11,31,53,0.06)' }}>
        <NavButton variant="secondary" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </NavButton>
        <NavButton variant="primary" onClick={handleNext}>
          Continue <ArrowRight className="ml-2 h-5 w-5" />
        </NavButton>
      </div>
    </div>
  );
};

export default PreferencesStep;
