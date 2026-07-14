import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Anchor, Mail, ArrowLeft } from "lucide-react";
import { Label } from "@/components/ui/label";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { forgotPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await forgotPassword(email);
      setEmailSent(true);
    } catch (error) {
      console.error("Forgot password error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="pt-24 pb-20 px-4">
          <div className="max-w-lg mx-auto bg-white p-10 rounded-2xl shadow-md border border-gray-100">
            <div className="text-center">
              <div className="flex justify-center">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
                  <Mail className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <h1 className="mt-6 text-3xl font-bold text-navy-900">
                Check your email
              </h1>
              <p className="mt-3 text-lg text-gray-600">
                We've sent a password reset link to <strong>{email}</strong>
              </p>
              <p className="mt-2 text-base text-gray-500">
                Click the link in the email to reset your password. If you don't see it, check your spam folder.
              </p>
              
              <div className="mt-8 space-y-4">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center w-full h-14 text-lg rounded-xl bg-[#093c80] hover:bg-[#093c80] text-white font-semibold shadow-md transition-colors"
                >
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Back to login
                </Link>
                
                <button
                  onClick={() => {
                    setEmailSent(false);
                    setEmail("");
                  }}
                  className="text-navy-600 hover:text-navy-700 font-medium"
                >
                  Try a different email address
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="pt-24 pb-20 px-4">
        <div className="max-w-lg mx-auto bg-white p-10 rounded-2xl shadow-md border border-gray-100">
          <div className="text-center mb-10">
            <div className="flex justify-center">
              <Anchor className="h-16 w-16 text-navy-600" />
            </div>
            <h1 className="mt-6 text-3xl font-bold text-navy-900">
              Forgot your password?
            </h1>
            <p className="mt-3 text-lg text-gray-600">
              No worries! Enter your email address and we'll send you a link to reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-3">
              <Label
                htmlFor="email"
                className="block text-lg font-medium text-gray-700"
              >
                Email address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="h-14 text-lg rounded-xl border-gray-300 border"
                aria-label="Email address"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-14 text-lg rounded-xl bg-[#093c80] hover:bg-[#093c80] text-white font-semibold shadow-md"
              disabled={isSubmitting}
              aria-label={isSubmitting ? "Sending reset email" : "Send reset email"}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <Mail className="mr-2 h-5 w-5 animate-pulse" />
                  Sending...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <Mail className="mr-2 h-5 w-5" />
                  Send reset email
                </span>
              )}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <Link
              to="/login"
              className="inline-flex items-center text-navy-600 hover:text-navy-700 font-medium"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
