import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";
import logoCream from "@/marketing/assets/buracrew-cream.svg";
import logoBlue from "@/marketing/assets/buracrew-blue.svg";
import { Label } from "@/components/ui/label";

const ADMIN_EMAILS = [
  "selimcherif1012@gmail.com",
  "adnanodima1@gmail.com",
  "sofia.jelovac@gmail.com",
  "skipper@example.com",
  "charter@example.com",
  "admin@example.com",
  "test@c",
];

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, user, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || "/";

  // Add effect to handle redirection when user data is available
  useEffect(() => {
    if (user && !isLoading) {
      // Redirect based on user role
      if (user.role === "skipper") {
        navigate("/dashboard/skipper", { replace: true });
      } else if (user.role === "charter") {
        navigate("/dashboard/charter", { replace: true });
      } else if (user.role === "admin") {
        navigate("/dashboard/admin", { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    }
  }, [user, isLoading, navigate, from]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await login(email, password);
    } catch (error) {
      if (error.message === "Email not confirmed") {
        navigate("/confirm-email", { state: { email } });
        return;
      }
      console.error("Login error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* ── Left: brand panel ── */}
      <div
        className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-14"
        style={{ background: "linear-gradient(150deg, #093c80 0%, #093c80 55%, #093C80 100%)" }}
      >
        {/* soft signal glow */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,242,125,0.13) 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-16 h-80 w-80 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(58,99,153,0.25) 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <Link to="/" className="relative flex items-center">
          <img src={logoCream} alt="BuraCrew" className="h-9 w-auto" />
        </Link>

        <div className="relative">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-8" style={{ background: "#fff27d" }} aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: "#fff27d" }}>
              The verified crew network
            </span>
          </div>
          <h2
            className="font-black leading-[1.05] tracking-tight text-white"
            style={{ fontSize: "clamp(2rem, 3.2vw, 3rem)" }}
          >
            Welcome back to <br />
            <span style={{ color: "rgba(255,255,255,0.55)" }}>the right crew.</span>
          </h2>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-white/65">
            Pick up where you left off — your listings, bookings, and verified crew, all in one place.
          </p>
        </div>

        <p className="relative text-xs text-white/40">Built on the Adriatic</p>
      </div>

      {/* ── Right: form ── */}
      <div className="flex flex-col bg-white">
        <div className="px-6 pt-8 sm:px-10">
          <Link to="/" className="inline-flex items-center lg:hidden">
            <img src={logoBlue} alt="BuraCrew" className="h-7 w-auto" />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h1 className="text-3xl font-black tracking-tight" style={{ color: "#2b3537" }}>
                Log in
              </h1>
              <p className="mt-2 text-base text-gray-500">
                Enter your details to access your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="h-12 rounded-xl border border-gray-200 text-base focus-visible:ring-[#093C80]"
                  aria-label="Email address"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                    Password
                  </Label>
                  <Link
                    to="/forgot-password"
                    className="text-sm font-medium hover:underline"
                    style={{ color: "#3a6399" }}
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="h-12 rounded-xl border border-gray-200 text-base focus-visible:ring-[#093C80]"
                  aria-label="Password"
                />
              </div>

              <Button
                type="submit"
                className="w-full h-12 rounded-xl text-base font-bold text-white shadow-md transition-all hover:scale-[1.01]"
                style={{ background: "#093C80" }}
                disabled={isSubmitting}
                aria-label={isSubmitting ? "Logging in" : "Log in"}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <LogIn className="mr-2 h-5 w-5 animate-spin" />
                    Logging in...
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    <LogIn className="mr-2 h-5 w-5" />
                    Log in
                  </span>
                )}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-base text-gray-500">
                Don't have an account?{" "}
                <Link to="/register" className="font-bold hover:underline" style={{ color: "#093C80" }}>
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
