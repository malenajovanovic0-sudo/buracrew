import { Label } from "@/components/ui/label";
import { ArrowLeft, Check } from "lucide-react";
import { GuestFormData } from "@/pages/GuestPreferenceForm";
import { Slider } from "@/components/ui/slider";

interface ExperienceStepProps {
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

const experienceLevels = [
  { value: "none", title: "No experience", desc: "First time on a sailboat" },
  { value: "beginner", title: "Beginner", desc: "Been on boats a few times" },
  { value: "intermediate", title: "Intermediate", desc: "Comfortable on sailboats" },
  { value: "advanced", title: "Advanced", desc: "Experienced sailor" },
  { value: "expert", title: "Expert", desc: "Have sailing certifications" },
];

const activities = [
  "Swimming", "Snorkeling", "Fishing", "Island Exploration",
  "Beach Time", "Sunset Cruises", "Water Sports", "Cultural Visits",
  "Nightlife", "Fine Dining", "Nature Photography",
];

const getComfortLabel = (level: number) => {
  switch (level) {
    case 1: return "Very Cautious";
    case 2: return "Somewhat Cautious";
    case 3: return "Balanced";
    case 4: return "Somewhat Adventurous";
    case 5: return "Very Adventurous";
    default: return "Balanced";
  }
};

const ExperienceStep = ({ formData, updateFormData, onNext, onBack }: ExperienceStepProps) => {
  const toggleActivity = (activity: string) => {
    updateFormData({
      preferredActivities: formData.preferredActivities.includes(activity)
        ? formData.preferredActivities.filter(a => a !== activity)
        : [...formData.preferredActivities, activity],
    });
  };

  return (
    <div className="w-full mx-auto animate-fadeIn" style={premiumCardStyle}>
      <h1 className="font-bold tracking-tight" style={{ fontSize: 34, color: '#0B1F35', letterSpacing: '-0.025em' }}>
        Sailing Experience
      </h1>
      <p className="mt-2 mb-2" style={{ fontSize: 15, color: '#6B839B', lineHeight: 1.6, maxWidth: 460 }}>
        This helps us match you with the right crew profile and style.
      </p>
      <div className="mb-9 mt-4" style={{ width: 40, height: 3, borderRadius: 2, background: 'linear-gradient(90deg, #1E4F7A, #2D6CA3)' }} />

      {/* Experience level */}
      <div className="mb-9">
        <label className="block text-sm font-semibold mb-3" style={{ color: '#0B1F35', fontSize: 14 }}>Your sailing experience</label>
        <div className="flex flex-col gap-3">
          {experienceLevels.map((lvl) => {
            const selected = formData.previousSailingExperience === lvl.value;
            return (
              <button
                key={lvl.value}
                type="button"
                onClick={() => updateFormData({ previousSailingExperience: lvl.value })}
                className="text-left p-5 transition-all duration-200"
                style={{
                  borderRadius: 16,
                  background: selected ? 'rgba(45,108,163,0.07)' : '#FFFFFF',
                  border: `1.5px solid ${selected ? '#2D6CA3' : 'rgba(11,31,53,0.08)'}`,
                  boxShadow: selected
                    ? '0px 0px 0px 3px rgba(45,108,163,0.10), 0px 6px 18px rgba(11,31,53,0.05)'
                    : '0px 3px 12px rgba(11,31,53,0.03)',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => { if (!selected) { e.currentTarget.style.borderColor = 'rgba(45,108,163,0.22)'; e.currentTarget.style.boxShadow = '0px 6px 20px rgba(11,31,53,0.06)'; } }}
                onMouseLeave={(e) => { if (!selected) { e.currentTarget.style.borderColor = 'rgba(11,31,53,0.08)'; e.currentTarget.style.boxShadow = '0px 3px 12px rgba(11,31,53,0.03)'; } }}
              >
                <p className="text-sm font-semibold" style={{ color: selected ? '#1E4F7A' : '#0B1F35' }}>{lvl.title}</p>
                <p className="text-xs mt-1" style={{ color: '#6B839B' }}>{lvl.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sailing style slider */}
      <div className="mb-9">
        <div className="flex justify-between items-center mb-3">
          <label className="text-sm font-semibold" style={{ color: '#0B1F35', fontSize: 14 }}>Preferred sailing style</label>
          <span
            className="text-xs font-bold px-4 py-1.5 rounded-full"
            style={{ background: 'rgba(45,108,163,0.10)', color: '#1E4F7A' }}
          >
            {getComfortLabel(formData.comfortLevel)}
          </span>
        </div>
        <Slider
          value={[formData.comfortLevel]}
          min={1}
          max={5}
          step={1}
          onValueChange={(v) => updateFormData({ comfortLevel: v[0] })}
          className="py-2"
        />
        <div className="flex justify-between text-xs mt-2" style={{ color: '#8A9BB5' }}>
          <span>Calm & relaxed</span>
          <span>Adventurous</span>
        </div>
      </div>

      {/* Activities */}
      <div className="mb-8">
        <label className="block text-sm font-semibold mb-1" style={{ color: '#0B1F35', fontSize: 14 }}>What activities interest you?</label>
        <p className="text-xs mb-3" style={{ color: '#6B839B' }}>Select all that apply</p>
        <div className="flex flex-wrap gap-2">
          {activities.map((activity) => {
            const selected = formData.preferredActivities.includes(activity);
            return (
              <button
                key={activity}
                type="button"
                onClick={() => toggleActivity(activity)}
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
                {activity}
                {selected && <Check className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-7" style={{ borderTop: '1px solid rgba(11,31,53,0.06)' }}>
        <button
          onClick={onBack}
          className="inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer"
          style={{
            height: 50, padding: '0 24px', borderRadius: 16,
            border: '1.5px solid rgba(11,31,53,0.12)',
            background: '#FFFFFF', color: '#0B1F35', fontSize: 14,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(45,108,163,0.03)'; e.currentTarget.style.borderColor = 'rgba(45,108,163,0.25)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.borderColor = 'rgba(11,31,53,0.12)'; }}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </button>
        <button
          onClick={onNext}
          className="inline-flex items-center justify-center font-bold text-white border-none cursor-pointer transition-all duration-200"
          style={{
            height: 52, padding: '0 32px', fontSize: 15,
            letterSpacing: '-0.01em',
            background: 'linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)',
            borderRadius: 16,
            boxShadow: '0px 16px 40px rgba(30,79,122,0.20)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0px 22px 50px rgba(30,79,122,0.26)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0px 16px 40px rgba(30,79,122,0.20)'; }}
        >
          Submit Preferences
        </button>
      </div>
    </div>
  );
};

export default ExperienceStep;
