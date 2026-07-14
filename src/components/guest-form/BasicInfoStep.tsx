import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { GuestFormData } from '@/pages/GuestPreferenceForm';
import { format } from 'date-fns';
import { ArrowLeft, ArrowRight, Calendar as CalendarIcon } from 'lucide-react';
import { useState } from 'react';

interface BasicInfoStepProps {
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
};

const inputStyle: React.CSSProperties = {
  height: 50,
  borderRadius: 14,
  border: '1.5px solid rgba(11,31,53,0.12)',
  background: '#FFFFFF',
  padding: '0 16px',
  fontSize: 14,
  color: '#0B1F35',
  width: '100%',
  outline: 'none',
  transition: 'border-color 200ms, box-shadow 200ms',
};

const inputFocusStyle = {
  borderColor: 'rgba(45,108,163,0.55)',
  boxShadow: '0px 0px 0px 4px rgba(45,108,163,0.12)',
};

const BasicInfoStep = ({ formData, updateFormData, onNext, onBack }: BasicInfoStepProps) => {
  const [fromDateOpen, setFromDateOpen] = useState(false);
  const [toDateOpen, setToDateOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [focused, setFocused] = useState<string | null>(null);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Please enter a valid email';
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    if (!formData.travelDates.from || !formData.travelDates.to) newErrors.dates = 'Both dates are required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validate()) onNext();
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getInputStyle = (field: string, hasError?: boolean): React.CSSProperties => ({
    ...inputStyle,
    ...(focused === field ? inputFocusStyle : {}),
    ...(hasError ? { borderColor: 'rgba(220,38,38,0.5)' } : {}),
  });

  const StepperControl = ({ value, onDecrement, onIncrement, min = 0 }: { value: number; onDecrement: () => void; onIncrement: () => void; min?: number }) => (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={onDecrement}
        disabled={value <= min}
        className="transition-all duration-150"
        style={{
          height: 40, width: 40, borderRadius: '50%',
          border: '1.5px solid rgba(11,31,53,0.12)',
          background: '#FFFFFF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, fontWeight: 500, color: '#0B1F35',
          opacity: value <= min ? 0.3 : 1,
          cursor: value <= min ? 'not-allowed' : 'pointer',
        }}
        onMouseEnter={(e) => { if (value > min) { e.currentTarget.style.borderColor = 'rgba(45,108,163,0.35)'; e.currentTarget.style.background = 'rgba(45,108,163,0.04)'; } }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(11,31,53,0.12)'; e.currentTarget.style.background = '#FFFFFF'; }}
      >
        −
      </button>
      <span className="text-xl font-bold tabular-nums" style={{ color: '#0B1F35', minWidth: 28, textAlign: 'center' }}>{value}</span>
      <button
        type="button"
        onClick={onIncrement}
        className="transition-all duration-150"
        style={{
          height: 40, width: 40, borderRadius: '50%',
          border: '1.5px solid rgba(11,31,53,0.12)',
          background: '#FFFFFF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, fontWeight: 500, color: '#0B1F35',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(45,108,163,0.35)'; e.currentTarget.style.background = 'rgba(45,108,163,0.04)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(11,31,53,0.12)'; e.currentTarget.style.background = '#FFFFFF'; }}
      >
        +
      </button>
    </div>
  );

  return (
    <div className="w-full mx-auto animate-fadeIn" style={{ ...premiumCardStyle, maxWidth: 920 }}>
      <h1 className="font-bold tracking-tight" style={{ fontSize: 34, color: '#0B1F35', letterSpacing: '-0.025em' }}>
        Trip Details
      </h1>
      <p className="mt-2 mb-2" style={{ fontSize: 15, color: '#6B839B', lineHeight: 1.6, maxWidth: 480 }}>
        This helps your charter prepare everything before you arrive.
      </p>
      <div className="mb-8 mt-4" style={{ width: 40, height: 3, borderRadius: 2, background: 'linear-gradient(90deg, #1E4F7A, #2D6CA3)' }} />

      {/* Error summary */}
      {Object.keys(errors).length > 0 && (
        <div className="mb-6 p-4 rounded-2xl flex gap-3" style={{ background: 'rgba(220,38,38,0.04)', border: '1px solid rgba(220,38,38,0.12)' }}>
          <div className="w-1 rounded-full flex-shrink-0" style={{ background: 'rgba(220,38,38,0.5)' }} />
          <div>
            <p className="text-sm font-semibold mb-1" style={{ color: '#0B1F35' }}>Please correct the following:</p>
            <ul className="list-disc pl-4 space-y-0.5">
              {Object.values(errors).map((error, i) => (
                <li key={i} className="text-sm" style={{ color: '#6B839B' }}>{error}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Contact section */}
      <h2 className="font-bold mb-1" style={{ fontSize: 22, color: '#0B1F35', letterSpacing: '-0.02em' }}>Contact</h2>
      <div className="mb-6" style={{ width: '100%', height: 1, background: 'rgba(11,31,53,0.06)', marginTop: 8 }} />

      <div className="grid grid-cols-1 gap-5 mb-10">
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: errors.name ? '#DC2626' : '#0B1F35', fontSize: 14 }}>Full name</label>
          <input
            value={formData.name}
            onChange={(e) => updateFormData({ name: e.target.value })}
            placeholder="Your full name"
            style={getInputStyle('name', !!errors.name)}
            onFocus={() => setFocused('name')}
            onBlur={() => setFocused(null)}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: errors.email ? '#DC2626' : '#0B1F35', fontSize: 14 }}>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => updateFormData({ email: e.target.value })}
              placeholder="email@example.com"
              style={getInputStyle('email', !!errors.email)}
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused(null)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2" style={{ color: errors.phone ? '#DC2626' : '#0B1F35', fontSize: 14 }}>Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => updateFormData({ phone: e.target.value })}
              placeholder="+1 (555) 000-0000"
              style={getInputStyle('phone', !!errors.phone)}
              onFocus={() => setFocused('phone')}
              onBlur={() => setFocused(null)}
            />
          </div>
        </div>
      </div>

      {/* Trip basics section */}
      <h2 className="font-bold mb-1" style={{ fontSize: 22, color: '#0B1F35', letterSpacing: '-0.02em' }}>Trip basics</h2>
      <div className="mb-6" style={{ width: '100%', height: 1, background: 'rgba(11,31,53,0.06)', marginTop: 8 }} />

      {/* Date range - grouped */}
      <div className="mb-7">
        <label className="block text-sm font-semibold mb-2" style={{ color: errors.dates ? '#DC2626' : '#0B1F35', fontSize: 14 }}>Date range</label>
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-0 overflow-hidden"
          style={{
            borderRadius: 14,
            border: `1.5px solid ${errors.dates ? 'rgba(220,38,38,0.5)' : 'rgba(11,31,53,0.10)'}`,
            background: 'rgba(11,31,53,0.015)',
          }}
        >
          <Popover open={fromDateOpen} onOpenChange={setFromDateOpen}>
            <PopoverTrigger asChild>
              <button
                className="flex items-center gap-3 text-left w-full transition-colors"
                style={{
                  height: 50, padding: '0 16px',
                  background: 'transparent',
                  borderRight: '1px solid rgba(11,31,53,0.06)',
                  border: 'none',
                  borderBottom: '1px solid rgba(11,31,53,0.06)',
                  cursor: 'pointer', fontSize: 14,
                  color: formData.travelDates.from ? '#0B1F35' : '#8A9BB5',
                }}
              >
                <CalendarIcon className="h-4 w-4 flex-shrink-0" style={{ color: '#1E4F7A' }} />
                {formData.travelDates.from ? format(formData.travelDates.from, 'PPP') : 'Start date'}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={formData.travelDates.from} onSelect={(d) => { updateFormData({ travelDates: { ...formData.travelDates, from: d } }); setFromDateOpen(false); }} initialFocus /></PopoverContent>
          </Popover>
          <Popover open={toDateOpen} onOpenChange={setToDateOpen}>
            <PopoverTrigger asChild>
              <button
                className="flex items-center gap-3 text-left w-full transition-colors"
                style={{
                  height: 50, padding: '0 16px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer', fontSize: 14,
                  color: formData.travelDates.to ? '#0B1F35' : '#8A9BB5',
                }}
              >
                <CalendarIcon className="h-4 w-4 flex-shrink-0" style={{ color: '#1E4F7A' }} />
                {formData.travelDates.to ? format(formData.travelDates.to, 'PPP') : 'End date'}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={formData.travelDates.to} onSelect={(d) => { updateFormData({ travelDates: { ...formData.travelDates, to: d } }); setToDateOpen(false); }} initialFocus disabled={(d) => formData.travelDates.from ? d < formData.travelDates.from : false} /></PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Party size + kids + pets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-7 mb-8">
        <div>
          <label className="block text-sm font-semibold mb-3" style={{ color: '#0B1F35', fontSize: 14 }}>Adults</label>
          <StepperControl value={formData.partySize} min={1} onDecrement={() => updateFormData({ partySize: Math.max(1, formData.partySize - 1) })} onIncrement={() => updateFormData({ partySize: formData.partySize + 1 })} />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-3" style={{ color: '#0B1F35', fontSize: 14 }}>Kids</label>
          <StepperControl value={formData.kidsCount} min={0} onDecrement={() => updateFormData({ kidsCount: Math.max(0, formData.kidsCount - 1) })} onIncrement={() => updateFormData({ kidsCount: formData.kidsCount + 1 })} />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-3" style={{ color: '#0B1F35', fontSize: 14 }}>Pets</label>
          <div className="flex gap-2">
            {[{ label: 'Yes', val: true }, { label: 'No', val: false }].map((opt) => {
              const selected = formData.hasPets === opt.val;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => updateFormData({ hasPets: opt.val })}
                  className="transition-all duration-150"
                  style={{
                    height: 40, padding: '0 20px',
                    borderRadius: 999,
                    fontSize: 13, fontWeight: 650,
                    background: selected ? 'rgba(45,108,163,0.12)' : '#FFFFFF',
                    border: `1.5px solid ${selected ? 'rgba(45,108,163,0.35)' : 'rgba(11,31,53,0.12)'}`,
                    color: selected ? '#1E4F7A' : '#5D738A',
                    cursor: 'pointer',
                    boxShadow: selected ? '0px 0px 0px 3px rgba(45,108,163,0.08)' : 'none',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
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
          onClick={handleNext}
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
          onMouseDown={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
          onMouseUp={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
        >
          Continue <ArrowRight className="ml-2 h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default BasicInfoStep;
