import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { updateSkipperInfo } from "@/integrations/supabase/util/skipper";

interface BusinessInfoSectionProps {
  onSave?: () => void;
  className?: string;
}

const BusinessInfoSection = ({ onSave, className = "" }: BusinessInfoSectionProps) => {
  const { user, updateUserDataSilently } = useAuth();

  // Form state
  const [companyName, setCompanyName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [vatPercentage, setVatPercentage] = useState("");
  const [iban, setIban] = useState("");
  const [swift, setSwift] = useState("");
  const [bankName, setBankName] = useState("");

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Load existing data on component mount
  useEffect(() => {
    if (!user?.id) return;

    const loadUserData = async () => {
      setIsLoading(true);
      try {
        if (user) {
          setCompanyName(user.company_name || "");
          setTaxId(user.tax_id || "");
          setVatPercentage(user.vat_percentage || "");
          setIban(user.iban || "");
          setSwift(user.swift || "");
          setBankName(user.bank_name || "");
        }
      } catch (error) {
        console.error("Error loading business info:", error);
        toast.error("Failed to load business information");
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    setIsSaving(true);
    try {
      // Prepare the data for saving to skipper_info
      const businessData = {
        id: user.id,
        company_name: companyName || null,
        tax_id: taxId || null,
        vat_percentage: vatPercentage || null,
        iban: iban || null,
        swift: swift || null,
        bank_name: bankName || null,
      };

      // Update skipper info directly without triggering loading state
      const result = await updateSkipperInfo(businessData);
      if (!result.success) {
        throw new Error("Failed to update business information");
      }

      // Update local user state to reflect changes immediately
      updateUserDataSilently({
        company_name: companyName || undefined,
        tax_id: taxId || undefined,
        vat_percentage: vatPercentage || undefined,
        iban: iban || undefined,
        swift: swift || undefined,
        bank_name: bankName || undefined,
      });

      toast.success("Business information updated successfully!");
      onSave?.();
    } catch (error) {
      console.error("Error saving business info:", error);
      toast.error("Failed to save business information");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className={cn("space-y-8", className)}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative h-full flex flex-col", className)}>
      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto max-h-[60vh] pr-2">
        <div className="space-y-8">
          <div>
            <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
              Business Information
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              Add your business and banking details for invoicing purposes (all fields are optional)
            </p>
          </div>

          {/* Company Information */}
          <div className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="companyName" className="text-lg">
                Company Name
              </Label>
              <Input
                id="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter your company name..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="taxId" className="text-lg">
                Tax ID / VAT Number
              </Label>
              <Input
                id="taxId"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder="Enter your tax ID or VAT number..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="vatPercentage" className="text-lg">
                VAT Percentage (%)
              </Label>
              <Input
                id="vatPercentage"
                value={vatPercentage}
                onChange={(e) => setVatPercentage(e.target.value)}
                placeholder="e.g., 20, 25..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
                type="text"
              />
              <p className="text-sm text-muted-foreground">
                Enter just the number (e.g., 20 for 20%)
              </p>
            </div>
          </div>

          {/* Banking Information */}
          <div className="space-y-6">
            <h3 className="text-xl font-medium border-b border-gray-200 pb-2 mt-8">
              Banking Information
            </h3>

            <div className="space-y-3">
              <Label htmlFor="bankName" className="text-lg">
                Bank Name
              </Label>
              <Input
                id="bankName"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Enter your bank name..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="iban" className="text-lg">
                IBAN
              </Label>
              <Input
                id="iban"
                value={iban}
                onChange={(e) => setIban(e.target.value)}
                placeholder="Enter your IBAN..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="swift" className="text-lg">
                SWIFT / BIC Code
              </Label>
              <Input
                id="swift"
                value={swift}
                onChange={(e) => setSwift(e.target.value)}
                placeholder="Enter your SWIFT/BIC code..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Fixed button outside scrollable area */}
      <div className="absolute bottom-4 right-4 z-10">
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="gap-2"
        >
          <Save size={16} />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};

export default BusinessInfoSection;

