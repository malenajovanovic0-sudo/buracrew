import { CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const premiumCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid rgba(11,31,53,0.06)',
  borderRadius: 20,
  boxShadow: '0px 25px 65px rgba(11,31,53,0.10), 0px 4px 12px rgba(11,31,53,0.04)',
  padding: '48px 36px',
  maxWidth: 640,
};

const SubmissionStep = () => {
  return (
    <div className="w-full mx-auto animate-fadeIn text-center" style={premiumCardStyle}>
      {/* Icon */}
      <div className="flex justify-center mb-6">
        <div
          className="h-16 w-16 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(30,79,122,0.10), rgba(45,108,163,0.15))',
            boxShadow: '0px 8px 24px rgba(30,79,122,0.10)',
          }}
        >
          <CheckCircle2 className="h-8 w-8" style={{ color: '#1E4F7A' }} />
        </div>
      </div>

      <h1 className="font-bold tracking-tight" style={{ fontSize: 34, color: '#0B1F35', letterSpacing: '-0.025em' }}>
        Preferences submitted
      </h1>
      <p className="mt-3 mb-3 mx-auto" style={{ fontSize: 15, color: '#6B839B', lineHeight: 1.6, maxWidth: 380 }}>
        Thank you — your charter team has received your responses.
      </p>
      <div className="flex justify-center mb-8">
        <div style={{ width: 40, height: 3, borderRadius: 2, background: 'linear-gradient(90deg, #1E4F7A, #2D6CA3)' }} />
      </div>

      {/* Next steps card */}
      <div
        className="text-left p-6 mb-8"
        style={{
          background: 'rgba(30,79,122,0.03)',
          borderRadius: 16,
          border: '1px solid rgba(11,31,53,0.06)',
        }}
      >
        <h3 className="text-sm font-bold mb-4" style={{ color: '#0B1F35' }}>What happens next</h3>
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <div className="mt-1 h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(45,108,163,0.10)' }}>
              <span className="text-xs font-bold" style={{ color: '#1E4F7A' }}>1</span>
            </div>
            <span className="text-sm" style={{ color: '#5D738A', lineHeight: 1.6 }}>Your charter company reviews your preferences.</span>
          </li>
          <li className="flex items-start gap-3">
            <div className="mt-1 h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(45,108,163,0.10)' }}>
              <span className="text-xs font-bold" style={{ color: '#1E4F7A' }}>2</span>
            </div>
            <span className="text-sm" style={{ color: '#5D738A', lineHeight: 1.6 }}>You'll be introduced to your matched crew and trip details.</span>
          </li>
        </ul>
      </div>

      {/* CTA */}
      <Link
        to="/"
        className="inline-flex items-center justify-center font-bold text-white transition-all duration-200"
        style={{
          height: 52, padding: '0 32px', fontSize: 15,
          letterSpacing: '-0.01em',
          background: 'linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)',
          borderRadius: 16,
          boxShadow: '0px 16px 40px rgba(30,79,122,0.20)',
          textDecoration: 'none',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0px 22px 50px rgba(30,79,122,0.26)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0px 16px 40px rgba(30,79,122,0.20)'; }}
      >
        Return to Homepage <ArrowRight className="ml-2 h-5 w-5" />
      </Link>
    </div>
  );
};

export default SubmissionStep;
