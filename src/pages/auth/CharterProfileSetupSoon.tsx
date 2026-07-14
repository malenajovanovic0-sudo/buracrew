
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Ship, Mail, ArrowLeft } from "lucide-react";

const CharterProfileSetupSoon = () => {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(window.location.search);
  const fromRegister = searchParams.get("from") === "register";
  
  const handleReturn = () => {
    if (fromRegister) {
      navigate("/login");
    } else {
      navigate("/dashboard/charter");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="pt-6">
          <div className="text-center mb-8">
            <div className="mx-auto h-20 w-20 rounded-full bg-navy-50 flex items-center justify-center mb-4">
              <Ship className="h-10 w-10 text-navy-600" />
            </div>
            <h1 className="text-2xl font-bold text-navy-900 mb-2">
              Charter Profile Setup Coming Soon!
            </h1>
            <p className="text-gray-600">
              We're actively developing the Charter Profile Setup experience.
            </p>
          </div>
          
          <div className="bg-sky-50 border border-sky-100 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <Mail className="h-5 w-5 text-sky-500 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-sky-800">Stay Updated</h3>
                <p className="mt-1 text-sm text-sky-700">
                  We've added you to our mailing list to keep you updated with our platform progress and innovation.
                </p>
              </div>
            </div>
          </div>
          
          <div className="mt-8 space-y-4">
            <Button
              onClick={handleReturn}
              className="w-full"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {fromRegister ? "Return to Login" : "Return to Dashboard"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CharterProfileSetupSoon;
