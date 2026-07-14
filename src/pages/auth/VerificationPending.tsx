import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader, CheckCircle, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useEffect } from "react";

const VerificationPending = () => {
  const { user, isLoading, refreshUserData } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.verified) {
      navigate(`/dashboard/${user.role}`);
    }
  })
  // Handle refresh button click
  const handleRefresh = async () => {
    try {
      await refreshUserData();

      // Navigate to the appropriate dashboard based on user role
      navigate(`/dashboard/${user.role}`);
    } catch (error) {
      toast.error("Failed to refresh account status.");
      console.error("Refresh error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-ocean-600" />
        <span className="ml-2 text-lg text-gray-700">Loading...</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-ocean-600">Verification Pending</CardTitle>
          <CardDescription>
            Your account is awaiting verification by an administrator.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-6 pt-6">
          <div className="rounded-full bg-amber-50 p-4">
            <Clock className="h-12 w-12 text-amber-500" />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-medium">What happens next?</h3>
            <p className="mt-2 text-sm text-gray-600">
              Our team is reviewing your account. Once verified, you'll have full access to the platform.
              This process typically takes 1-2 business days.
            </p>
          </div>

          <div className="w-full space-y-2 rounded-lg bg-gray-50 p-4">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm font-medium">Account created</p>
                <p className="text-xs text-gray-500">Your account has been successfully created</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Clock className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-sm font-medium">Verification in progress</p>
                <p className="text-xs text-gray-500">An administrator will review your account</p>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3">
          <Button
            className="w-full"
            variant="default"
            onClick={handleRefresh}
          >
            Check Verification Status
          </Button>
          <Button
            className="w-full"
            variant="outline"
            onClick={() => navigate("/")}
          >
            Return to Home
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default VerificationPending;
