
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface BusinessInfoStepProps {
  accountAddress: string;
  setAccountAddress: (address: string) => void;
}

const BusinessInfoStep = ({
  accountAddress,
  setAccountAddress,
}: BusinessInfoStepProps) => {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold mb-6">Business Information</h2>
      
      <div className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="accountAddress" className="text-lg">Billing Address</Label>
          <Textarea 
            id="accountAddress" 
            value={accountAddress} 
            onChange={(e) => setAccountAddress(e.target.value)} 
            placeholder="Enter address registered on the account" 
            rows={4}
            className="text-lg rounded-xl p-4 border-gray-300"
            aria-label="Billing address"
          />
          <p className="text-base text-muted-foreground mt-1">Address registered with your payment account</p>
        </div>
      </div>
    </div>
  );
};

export default BusinessInfoStep;
