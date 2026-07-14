import { useState } from "react";
import { Link } from "react-router-dom";
import { UserRole } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserPlus, Gift, ArrowRight } from "lucide-react";

const C = { blue: "#093C80", ocean: "#3a6399", graphite: "#2b3537" };

interface RegistrationFormProps {
  role: UserRole;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onBackToSelection: () => void;
  name: string;
  setName: (value: string) => void;
  email: string;
  setEmail: (value: string) => void;
  phone: string;
  setPhone: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  confirmPassword: string;
  setConfirmPassword: (value: string) => void;
  referralCode: string;
  setReferralCode: (value: string) => void;
  isSubmitting: boolean;
}

const RegistrationForm = ({
  role,
  onSubmit,
  onBackToSelection,
  name,
  setName,
  email,
  setEmail,
  phone,
  setPhone,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  referralCode,
  setReferralCode,
  isSubmitting,
}: RegistrationFormProps) => {
  const accent = role === "skipper" ? C.ocean : C.blue;
  return (
    <div
      className="mx-auto max-w-md rounded-2xl bg-white px-8 py-9"
      style={{ border: "1px solid rgba(9,60,128,0.1)", boxShadow: "0 12px 40px -20px rgba(9,60,128,0.3)" }}
    >
      <div className="mb-7">
        <span
          className="mb-4 inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white"
          style={{ background: accent }}
        >
          {role === "skipper" ? "Crew" : "Charter"}
        </span>
        <h1 className="text-2xl font-black tracking-tight" style={{ color: C.graphite }}>
          Create your account
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Join BuraCrew and connect with maritime professionals worldwide.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {role === "skipper" ? "Full Name" : "Company Name"}
          </label>
          <Input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              role === "skipper"
                ? "Enter your full name"
                : "Enter your company name"
            }
            required
            className="h-11 rounded-xl border border-gray-200"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Email
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
            className="h-11 rounded-xl border border-gray-200"
          />
        </div>
        {role === "skipper" && (
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Phone number
            </label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              required
              className="h-11 rounded-xl border border-gray-200"
            />
            <p className="mt-1 text-xs text-gray-500">
              Include country code (e.g. +44 for UK).
            </p>
          </div>
        )}

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Password
          </label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password (min 8 characters)"
            required
            minLength={8}
            className="h-11 rounded-xl border border-gray-200"
          />
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Confirm Password
          </label>
          <Input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            required
            className="h-11 rounded-xl border border-gray-200"
          />
        </div>

        {role === "skipper" && (
          <div>
            <label
              htmlFor="referralCode"
              className="block text-sm font-medium text-gray-700 mb-1 flex items-center"
            >
              <Gift className="mr-2 h-4 w-4 text-sky-600" />
              Referral Code (optional)
            </label>
            <Input
              id="referralCode"
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="Optional - Enter referral code if you have one"
              className="h-11 rounded-xl border border-gray-200"
            />
            <p className="mt-1 text-xs text-gray-500">
              Have a referral code? Enter it here to get special benefits.
            </p>
          </div>
        )}

        <Button
          type="submit"
          className="h-12 w-full rounded-xl text-base font-bold text-white transition-all hover:scale-[1.01]"
          style={{ background: accent }}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Creating account...
            </span>
          ) : (
            <span className="flex items-center">
              <UserPlus className="mr-2 h-4 w-4" />
              Create account
            </span>
          )}
        </Button>

        <p className="text-xs text-gray-500 text-center">
          By creating an account, you agree to our{" "}
          <Link to="/terms" className="text-navy-600 hover:text-navy-700">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="text-navy-600 hover:text-navy-700">
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <div className="mt-6 text-center">
        <p className="text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-navy-600 hover:text-navy-700 font-medium"
          >
            Log in
          </Link>
        </p>

        <Button
          variant="ghost"
          size="sm"
          className="mt-2 text-gray-500"
          onClick={onBackToSelection}
        >
          <ArrowRight className="mr-1 h-3 w-3 rotate-180" />
          Back to account selection
        </Button>
      </div>
    </div>
  );
};

export default RegistrationForm;
