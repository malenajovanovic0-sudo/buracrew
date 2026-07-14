import { Button } from "@/components/ui/button";
import { ArrowRight, CalendarDays, Utensils, Compass, Shield } from "lucide-react";

interface GuestFormIntroProps {
  onContinue: () => void;
}

const infoCards = [
  {
    icon: CalendarDays,
    title: "Your trip basics",
    desc: "Dates, group size, and contact info",
  },
  {
    icon: Utensils,
    title: "Your onboard preferences",
    desc: "Diet, language, and vibe",
  },
  {
    icon: Compass,
    title: "Experience & activities",
    desc: "Sailing comfort and interests",
  },
];

const premiumCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid rgba(11,31,53,0.06)',
  borderRadius: 20,
  boxShadow: '0px 25px 65px rgba(11,31,53,0.10), 0px 4px 12px rgba(11,31,53,0.04)',
  padding: '44px 36px',
  maxWidth: 920,
};

const GuestFormIntro = ({ onContinue }: GuestFormIntroProps) => {
  return (
    <div className="w-full mx-auto animate-fadeIn" style={premiumCardStyle}>
      {/* Header */}
      <div className="text-center mb-10">
        <h1
          className="font-bold tracking-tight"
          style={{ fontSize: 36, color: '#0B1F35', letterSpacing: '-0.025em', lineHeight: 1.15 }}
        >
          Guest Preference Form
        </h1>
        <p
          className="mt-3 mx-auto"
          style={{ fontSize: 16, color: '#6B839B', lineHeight: 1.7, maxWidth: 480 }}
        >
          Help us tailor the perfect crew and onboard experience for your trip.
        </p>
        {/* Decorative divider */}
        <div className="flex justify-center mt-5">
          <div style={{ width: 48, height: 3, borderRadius: 2, background: 'linear-gradient(90deg, #1E4F7A, #2D6CA3)' }} />
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {infoCards.map((card) => (
          <div
            key={card.title}
            className="flex flex-col items-center text-center p-6 transition-all duration-200 cursor-default group"
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid rgba(11,31,53,0.08)',
              boxShadow: '0px 6px 20px rgba(11,31,53,0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0px 14px 36px rgba(11,31,53,0.09)';
              e.currentTarget.style.borderColor = 'rgba(45,108,163,0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0px 6px 20px rgba(11,31,53,0.04)';
              e.currentTarget.style.borderColor = 'rgba(11,31,53,0.08)';
            }}
          >
            <div
              className="h-11 w-11 rounded-xl flex items-center justify-center mb-4"
              style={{ background: 'rgba(30,79,122,0.08)' }}
            >
              <card.icon className="h-5 w-5" style={{ color: '#1E4F7A' }} />
            </div>
            <p className="font-semibold text-sm" style={{ color: '#0B1F35' }}>{card.title}</p>
            <p className="text-xs mt-1.5" style={{ color: '#6B839B', lineHeight: 1.5 }}>{card.desc}</p>
          </div>
        ))}
      </div>

      {/* Privacy strip */}
      <div
        className="flex items-start gap-3 mb-10 px-5 py-4"
        style={{
          background: 'rgba(30,79,122,0.03)',
          borderRadius: 14,
          border: '1px solid rgba(11,31,53,0.06)',
        }}
      >
        <Shield className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: '#1E4F7A' }} />
        <div>
          <p className="text-xs font-semibold mb-0.5" style={{ color: '#0B1F35' }}>Privacy</p>
          <p className="text-xs" style={{ color: '#6B839B', lineHeight: 1.6 }}>
            Your responses are shared only with your charter company and relevant crew for planning your trip.
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="flex justify-center">
        <button
          onClick={onContinue}
          className="inline-flex items-center justify-center font-bold text-white border-none cursor-pointer transition-all duration-200"
          style={{
            height: 52,
            padding: '0 36px',
            fontSize: 15,
            letterSpacing: '-0.01em',
            background: 'linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)',
            borderRadius: 16,
            boxShadow: '0px 16px 40px rgba(30,79,122,0.20)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0px 22px 50px rgba(30,79,122,0.26)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0px 16px 40px rgba(30,79,122,0.20)';
          }}
          onMouseDown={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0px 12px 28px rgba(30,79,122,0.20)';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0px 22px 50px rgba(30,79,122,0.26)';
          }}
        >
          Start <ArrowRight className="ml-2 h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default GuestFormIntro;
