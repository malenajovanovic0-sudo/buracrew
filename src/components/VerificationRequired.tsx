import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const VerificationRequired = () => {
  const navigate = useNavigate();

  return (
    <div className="container flex items-center justify-center min-h-screen py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Verification Required</CardTitle>
          <CardDescription className="text-center">
            Your account needs to be verified by an admin before you can access the dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="text-center text-muted-foreground">
            <p>
              We're currently reviewing your account. This process typically takes 1-2 business days.
            </p>
            <p className="mt-2">
              You'll receive an email notification once your account has been verified.
            </p>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            onClick={() => navigate("/")}
            className="w-full"
            variant="outline"
          >
            Return to Home
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default VerificationRequired;
