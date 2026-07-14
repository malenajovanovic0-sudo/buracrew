
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Filter, ChevronUp, ChevronDown } from "lucide-react";

interface AdvancedSearchOptionsProps {
  showAdvanced: boolean;
  setShowAdvanced: (value: boolean) => void;
  experienceLevel: string;
  setExperienceLevel: (value: string) => void;
  petFriendly: string;
  setPetFriendly: (value: string) => void;
  isSmoker: string;
  setIsSmoker: (value: string) => void;
  allowsKids: string;
  setAllowsKids: (value: string) => void;
  hasVisibleTattoos: string;
  setHasVisibleTattoos: (value: string) => void;
  lgbtqFriendly: string;
  setLgbtqFriendly: (value: string) => void;
  languages: string[];
  setLanguages: (value: string[]) => void;
  proOnly: string;
  setProOnly: (value: string) => void;
}

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 650,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: '#5D738A',
  marginBottom: 10,
};

const miniCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #EEF3FA',
  borderRadius: 16,
  padding: 16,
  boxShadow: '0px 14px 34px rgba(11,31,53,0.06)',
};

interface ChipGroupProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}

const ChipGroup = ({ label, value, onChange, options }: ChipGroupProps) => (
  <div style={miniCardStyle}>
    <div style={labelStyle}>{label}</div>
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            style={{
              borderRadius: 999,
              padding: '8px 12px',
              fontSize: 13,
              fontWeight: 650,
              border: selected
                ? '1px solid rgba(45,108,163,0.35)'
                : '1px solid rgba(11,31,53,0.12)',
              background: selected
                ? 'rgba(45,108,163,0.12)'
                : 'rgba(11,31,53,0.04)',
              color: selected ? '#1E4F7A' : 'rgba(11,31,53,0.75)',
              boxShadow: selected ? '0px 0px 0px 4px rgba(45,108,163,0.10)' : 'none',
              cursor: 'pointer',
              transition: '160ms ease',
            }}
            onMouseEnter={(e) => {
              if (!selected) {
                e.currentTarget.style.background = 'rgba(45,108,163,0.08)';
                e.currentTarget.style.borderColor = 'rgba(45,108,163,0.22)';
                e.currentTarget.style.color = '#1E4F7A';
              }
            }}
            onMouseLeave={(e) => {
              if (!selected) {
                e.currentTarget.style.background = 'rgba(11,31,53,0.04)';
                e.currentTarget.style.borderColor = 'rgba(11,31,53,0.12)';
                e.currentTarget.style.color = 'rgba(11,31,53,0.75)';
              }
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  </div>
);

const yesNoAny = [
  { value: "any", label: "Any" },
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

const experienceOptions = [
  { value: "any", label: "Any" },
  { value: "beginner", label: "0–2 yrs" },
  { value: "intermediate", label: "2–5 yrs" },
  { value: "experienced", label: "5–8 yrs" },
  { value: "expert", label: "8+ yrs" },
];

const AdvancedSearchOptions = ({
  showAdvanced,
  setShowAdvanced,
  experienceLevel,
  setExperienceLevel,
  petFriendly,
  setPetFriendly,
  isSmoker,
  setIsSmoker,
  allowsKids,
  setAllowsKids,
  hasVisibleTattoos,
  setHasVisibleTattoos,
  lgbtqFriendly,
  setLgbtqFriendly,
  languages,
  setLanguages,
  proOnly,
  setProOnly,
}: AdvancedSearchOptionsProps) => {
  const toggleLanguage = (lang: string) => {
    setLanguages(
      languages.includes(lang)
        ? languages.filter((x) => x !== lang)
        : [...languages, lang]
    );
  };

  return (
    <Collapsible
      open={showAdvanced}
      onOpenChange={setShowAdvanced}
      style={{
        background: '#F5F9FF',
        border: '1px solid #EEF3FA',
        borderRadius: 18,
        overflow: 'hidden',
      }}
    >
      <CollapsibleTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className="flex w-full items-center justify-between p-4 hover:bg-transparent"
        >
          <div className="flex items-center">
            <Filter className="mr-2 h-4 w-4" style={{ color: '#0B1F35' }} />
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0B1F35' }}>
              Advanced Matching Options
            </span>
          </div>
          {showAdvanced ? (
            <ChevronUp className="h-4 w-4" style={{ color: 'rgba(11,31,53,0.55)' }} />
          ) : (
            <ChevronDown className="h-4 w-4" style={{ color: 'rgba(11,31,53,0.55)' }} />
          )}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="px-4 pb-4 grid grid-cols-2 gap-3">
          <ChipGroup
            label="Experience Level"
            value={experienceLevel}
            onChange={setExperienceLevel}
            options={experienceOptions}
          />
          <ChipGroup label="Pet Friendly" value={petFriendly} onChange={setPetFriendly} options={yesNoAny} />
          <ChipGroup label="Smoker" value={isSmoker} onChange={setIsSmoker} options={yesNoAny} />
          <ChipGroup label="Kids on Board" value={allowsKids} onChange={setAllowsKids} options={yesNoAny} />
          <ChipGroup label="Visible Tattoos" value={hasVisibleTattoos} onChange={setHasVisibleTattoos} options={yesNoAny} />
          <ChipGroup label="LGBTQ+ Friendly" value={lgbtqFriendly} onChange={setLgbtqFriendly} options={yesNoAny} />

          {/* Languages */}
          <div style={miniCardStyle}>
            <div style={labelStyle}>Languages</div>
            <div className="flex flex-wrap gap-3">
              {["English", "Croatian", "German", "French", "Italian", "Czech"].map((lang) => {
                const selected = languages.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    aria-pressed={selected}
                    style={{
                      borderRadius: 999,
                      padding: '10px 14px',
                      fontSize: 13,
                      fontWeight: 650,
                      border: selected
                        ? '1px solid rgba(45,108,163,0.35)'
                        : '1px solid rgba(11,31,53,0.12)',
                      background: selected
                        ? 'rgba(45,108,163,0.12)'
                        : '#FFFFFF',
                      color: selected ? '#1E4F7A' : 'rgba(11,31,53,0.70)',
                      cursor: 'pointer',
                      transition: '160ms ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!selected) {
                        e.currentTarget.style.background = 'rgba(45,108,163,0.08)';
                        e.currentTarget.style.borderColor = 'rgba(45,108,163,0.22)';
                        e.currentTarget.style.color = '#1E4F7A';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!selected) {
                        e.currentTarget.style.background = '#FFFFFF';
                        e.currentTarget.style.borderColor = 'rgba(11,31,53,0.12)';
                        e.currentTarget.style.color = 'rgba(11,31,53,0.70)';
                      }
                    }}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
            <p style={{ fontSize: 13, color: '#5D738A', marginTop: 10 }}>
              Click a language to select it. Click again to deselect.
            </p>
          </div>
          <ChipGroup label="Pro Members Only" value={proOnly} onChange={setProOnly} options={yesNoAny} />
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default AdvancedSearchOptions;
