import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  User,
  Mail,
  Phone,
  Flag,
  Home,
  MapPin,
  Building,
  FileText,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const interests = [
  { id: "interest1", label: "" },
  { id: "interest2", label: "" },
  { id: "interest3", label: "" },
  { id: "interest4", label: "" },
  { id: "interest5", label: "" },
];

const PartnerApplicationForm = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    companyName: "",
    country: "",
    zipCode: "",
    city: "",
    address: "",
    interests: [] as string[],
    additionalInfo: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (id: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      interests: checked
        ? [...prev.interests, id]
        : prev.interests.filter((item) => item !== id),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Here you would normally send the data to an API
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      toast({
        title: "Application Submitted",
        description: "Thank you for your interest. We'll be in touch soon!",
      });
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <svg
            className="w-8 h-8 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-navy-900 mb-4">
          Application Submitted!
        </h2>
        <p className="text-gray-600 mb-6">
          Thank you for your interest in partnering with Bo-Crew. Our team will
          review your application and contact you shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
      <h2 className="text-2xl font-semibold text-navy-900 mb-6 text-center">
        Partner Application Form
      </h2>

      <form onSubmit={handleSubmit}>
        {/* Contact Info */}
        <div className="mb-8">
          <h3 className="text-xl font-medium text-gray-800 mb-4 uppercase">
            Contact Info
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">Name *</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <User className="h-5 w-5" />
                </div>
                <Input
                  id="firstName"
                  name="firstName"
                  placeholder="First Name"
                  className="pl-10"
                  required
                  value={formData.firstName}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name *</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <User className="h-5 w-5" />
                </div>
                <Input
                  id="lastName"
                  name="lastName"
                  placeholder="Last Name"
                  className="pl-10"
                  required
                  value={formData.lastName}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Mail className="h-5 w-5" />
                </div>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Email Address"
                  className="pl-10"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telephone Number *</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Phone className="h-5 w-5" />
                </div>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Telephone Number"
                  className="pl-10"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="mb-8">
          <h3 className="text-xl font-medium text-gray-800 mb-4 uppercase">
            Customer Info
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Building className="h-5 w-5" />
                </div>
                <Input
                  id="companyName"
                  name="companyName"
                  placeholder="Company Name"
                  className="pl-10"
                  required
                  value={formData.companyName}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Flag className="h-5 w-5" />
                </div>
                <Input
                  id="country"
                  name="country"
                  placeholder="Country"
                  className="pl-10"
                  value={formData.country}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="zipCode">Zip Code</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <MapPin className="h-5 w-5" />
                </div>
                <Input
                  id="zipCode"
                  name="zipCode"
                  placeholder="Zip Code"
                  className="pl-10"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <MapPin className="h-5 w-5" />
                </div>
                <Input
                  id="city"
                  name="city"
                  placeholder="City"
                  className="pl-10"
                  value={formData.city}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address 1</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Home className="h-5 w-5" />
                </div>
                <Input
                  id="address"
                  name="address"
                  placeholder="Address Line 1"
                  className="pl-10"
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Interested In - keeping the structure but removing specific options */}
        <div className="mb-8">
          <h3 className="text-xl font-medium text-gray-800 mb-4 uppercase">
            I AM INTERESTED IN:
          </h3>
          <div className="space-y-4">
            {interests.map((interest) => (
              <div key={interest.id} className="flex items-center space-x-2">
                <Checkbox
                  id={interest.id}
                  checked={formData.interests.includes(interest.id)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange(interest.id, checked as boolean)
                  }
                />
                <label
                  htmlFor={interest.id}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {interest.label}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Additional Info */}
        <div className="mb-8">
          <h3 className="text-xl font-medium text-gray-800 mb-4 uppercase">
            Additional Info
          </h3>
          <div className="space-y-2">
            <Label htmlFor="additionalInfo">Additional Information</Label>
            <Textarea
              id="additionalInfo"
              name="additionalInfo"
              placeholder="Add any additional information or specific requirements..."
              className="min-h-[120px]"
              value={formData.additionalInfo}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="flex justify-center">
          <Button
            type="submit"
            className="bg-ocean-600 hover:bg-ocean-700 text-white px-8 py-6"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Application"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PartnerApplicationForm;
