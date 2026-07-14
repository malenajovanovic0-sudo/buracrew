import { ReactElement } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader } from "lucide-react";

interface User {
  email: string | null;
  role: string;
}

interface ProtectedProps {
  children: (props: { user: User }) => ReactElement;
  adminOnly?: boolean;
  skipperOnly?: boolean;
  charterOnly?: boolean;
}

const Protected = ({
  children,
  adminOnly = false,
  skipperOnly = false,
  charterOnly = false,
}: ProtectedProps) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-ocean-600" />
        <span className="ml-2 text-lg text-gray-700">Loading...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login page with return url
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }

  if (user) {
    // Check verification status - only admins bypass this check
    // Also bypass for profile setup pages and the profile page to allow users to complete/view their profiles
    const isProfileSetupPage = location.pathname.includes('/profile-setup');
    const isVerificationPage = location.pathname === '/verification-pending';
    const isProfilePage = location.pathname === '/profile';
    const isDashboardPage = location.pathname.includes('/dashboard/');

    // Only redirect unverified users if they're trying to access dashboard pages
    // if (
    //   user.role !== "admin" &&
    //   user.verified === false &&
    //   isDashboardPage &&
    //   !isProfileSetupPage &&
    //   !isVerificationPage
    // ) {
    //   return <Navigate to="/verification-pending" replace />;
    // }

    // Handle role-specific routes
    if (adminOnly && user.role !== "admin") {
      return <Navigate to={`/dashboard/${user.role}`} replace />;
    }

    if (skipperOnly && user.role !== "skipper") {
      return <Navigate to={`/dashboard/${user.role}`} replace />;
    }

    if (charterOnly && user.role !== "charter") {
      return <Navigate to={`/dashboard/${user.role}`} replace />;
    }

    // Only redirect if we're on a dashboard path that doesn't match the user's role
    if (location.pathname.includes("/dashboard/")) {
      const pathParts = location.pathname.split("/dashboard/");
      if (pathParts.length > 1) {
        const requestedRole = pathParts[1].split("/")[0]; // Get the role part only
        if (
          requestedRole !== user.role &&
          ["skipper", "charter"].includes(requestedRole)
        ) {
          // For admin users, redirect to /admin
          if (user.role === "admin") {
            return <Navigate to="/admin" replace />;
          }
          // For other users, redirect to their dashboard
          return (
            <Navigate
              to={`/dashboard/${user.role}${location.search}`}
              replace
            />
          );
        }
      }
    }
  }

  return <>{children({ user })}</>;
};

export default Protected;
