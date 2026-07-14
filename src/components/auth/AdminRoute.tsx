import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader } from "lucide-react";

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-ocean-600" />
        <span className="ml-2 text-lg text-gray-700">Loading...</span>
      </div>
    );
  }

  // Check if user exists and has admin role
  if (!user || user.role !== "admin") {
    // console.log("Admin route access denied:", user);
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default AdminRoute;
