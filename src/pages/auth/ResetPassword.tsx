import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Anchor, Lock, Eye, EyeOff } from "lucide-react";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isValidSession, setIsValidSession] = useState<boolean | null>(null);
  
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Check if we have a valid session from the password reset link
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error || !session) {
          setIsValidSession(false);
          return;
        }

        // Check if this is a password recovery session
        const accessToken = searchParams.get('access_token');
        const refreshToken = searchParams.get('refresh_token');
        
        if (accessToken && refreshToken) {
          // Set the session from URL parameters
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          
          if (sessionError) {
            setIsValidSession(false);
            return;
          }
        }
        
        setIsValidSession(true);
      } catch (err) {
        console.error("Session check error:", err);
        setIsValidSession(false);
      }
    };

    checkSession();
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setIsSubmitting(true);

    try {
      await resetPassword(password);
      navigate("/login", { 
        state: { message: "Password reset successfully! Please log in with your new password." }
      });
    } catch (error) {
      console.error("Reset password error:", error);
      setError("Failed to reset password. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading while checking session
  if (isValidSession === null) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="pt-24 pb-20 px-4">
          <div className="max-w-lg mx-auto bg-white p-10 rounded-2xl shadow-md border border-gray-100">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-navy-600 mx-auto"></div>
              <p className="mt-4 text-lg text-gray-600">Verifying reset link...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error if session is invalid
  if (isValidSession === false) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="pt-24 pb-20 px-4">
          <div className="max-w-lg mx-auto bg-white p-10 rounded-2xl shadow-md border border-gray-100">
            <div className="text-center">
              <div className="flex justify-center">
                <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center">
                  <Lock className="h-8 w-8 text-red-600" />
                </div>
              </div>
              <h1 className="mt-6 text-3xl font-bold text-navy-900">
                Invalid or Expired Link
              </h1>
              <p className="mt-3 text-lg text-gray-600">
                This password reset link is invalid or has expired.
              </p>
              <p className="mt-2 text-base text-gray-500">
                Please request a new password reset link.
              </p>
              
              <div className="mt-8">
                <Button
                  onClick={() => navigate("/forgot-password")}
                  className="w-full h-14 text-lg rounded-xl bg-[#093c80] hover:bg-[#093c80] text-white font-semibold shadow-md"
                >
                  Request New Reset Link
                </Button>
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
              Reset your password
            </h1>
            <p className="mt-3 text-lg text-gray-600">
              Enter your new password below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                <p className="text-red-600 text-center">{error}</p>
              </div>
            )}

            <div className="space-y-3">
              <Label
                htmlFor="password"
                className="block text-lg font-medium text-gray-700"
              >
                New Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your new password"
                  required
                  minLength={6}
                  className="h-14 text-lg rounded-xl border-gray-300 border pr-12"
                  aria-label="New password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <Label
                htmlFor="confirmPassword"
                className="block text-lg font-medium text-gray-700"
              >
                Confirm New Password
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  required
                  minLength={6}
                  className="h-14 text-lg rounded-xl border-gray-300 border pr-12"
                  aria-label="Confirm new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-14 text-lg rounded-xl bg-[#093c80] hover:bg-[#093c80] text-white font-semibold shadow-md"
              disabled={isSubmitting}
              aria-label={isSubmitting ? "Updating password" : "Update password"}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <Lock className="mr-2 h-5 w-5 animate-pulse" />
                  Updating password...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <Lock className="mr-2 h-5 w-5" />
                  Update password
                </span>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
