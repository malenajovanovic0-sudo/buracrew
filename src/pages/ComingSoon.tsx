import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";

const ADMIN_EMAILS = [
  "selim@buracrew.com",
  "admin@buracrew.com",
  // Add more admin emails here
];

const ComingSoon = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    // If user is an admin, redirect to dashboard
    if (user && ADMIN_EMAILS.includes(user.email)) {
      navigate("/dashboard/skipper");
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        {/* Logo or Brand Name */}
        <div className="text-4xl md:text-5xl font-bold text-navy-900 font-montserrat">
          BuraCrew
        </div>

        {/* Coming Soon Text */}
        <div className="space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold text-navy-900">
            Coming Soon
          </h1>
          <p className="text-lg text-navy-600/80 max-w-md mx-auto">
            We're working hard to bring you an amazing experience. Our platform
            will be ready soon!
          </p>
        </div>

        {/* Email Notification Section */}
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md mx-auto border border-gray-100">
          <div className="flex items-start space-x-4">
            <div className="bg-sky-100 p-3 rounded-full">
              <Mail className="h-6 w-6 text-sky-600" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-navy-900">Stay Updated</h3>
              <p className="text-sm text-navy-600/80 mt-1">
                We've added you to our mailing list and will notify you as soon
                as we launch!
              </p>
            </div>
          </div>
        </div>

        {/* Return Button */}
        <div>
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            className="text-navy-600 border-navy-200 hover:bg-navy-50"
          >
            Return to Home
          </Button>
        </div>

        {/* Footer Text */}
        <div className="text-sm text-navy-600/60">
          © {new Date().getFullYear()} BuraCrew. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default ComingSoon;
