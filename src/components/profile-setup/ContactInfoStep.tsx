import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ContactInfoStepProps {
  currentCountry: string;
  setCurrentCountry: (value: string) => void;
  currentCity: string;
  setCurrentCity: (value: string) => void;
  street: string;
  setStreet: (value: string) => void;
  phone: string;
  setPhone: (value: string) => void;
  whatsapp: string;
  setWhatsapp: (value: string) => void;
  countries: string[];
  setIsValid: (isValid: boolean) => void;
}

const ContactInfoStep = ({
  currentCountry,
  setCurrentCountry,
  currentCity,
  setCurrentCity,
  street,
  setStreet,
  phone,
  setPhone,
  whatsapp,
  setWhatsapp,
  countries,
  setIsValid,
}: ContactInfoStepProps) => {
  const [isValidForm, setIsValidForm] = useState(false);

  useEffect(() => {
    // Check if all required fields are filled (WhatsApp is optional)
    const isValid =
      currentCountry !== "" &&
      currentCity.trim() !== "" &&
      street.trim() !== "" &&
      phone.trim() !== "";

    setIsValidForm(isValid);
    setIsValid(isValid);
  }, [currentCountry, currentCity, street, phone, setIsValid]);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold mb-6">Contact Information</h2>
      <p className="text-sm text-gray-500 mb-4">
        Fields marked with * are required. Other fields are optional.
      </p>

      <div className="space-y-6">
        <div className="space-y-3">
          <Label htmlFor="currentCountry" className="text-lg">
            Country of Residence *
          </Label>
          <Select
            value={currentCountry}
            onValueChange={setCurrentCountry}
            required
          >
            <SelectTrigger className="h-14 text-lg rounded-xl border-gray-300">
              <SelectValue placeholder="Select your country of residence" />
            </SelectTrigger>
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <Label htmlFor="currentCity" className="text-lg">
            City *
          </Label>
          <Input
            id="currentCity"
            value={currentCity}
            onChange={(e) => setCurrentCity(e.target.value)}
            placeholder="Enter your current city"
            required
            className="h-14 text-lg rounded-xl border-gray-300"
            aria-label="Current city"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="street" className="text-lg">
            Street Address *
          </Label>
          <Input
            id="street"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="Enter your street address"
            required
            className="h-14 text-lg rounded-xl border-gray-300"
            aria-label="Street address"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="phone" className="text-lg">
            Phone Number *
          </Label>
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your phone number"
            required
            className="h-14 text-lg rounded-xl border-gray-300"
            aria-label="Phone number"
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="whatsapp" className="text-lg">
            WhatsApp Number (Optional)
          </Label>
          <Input
            id="whatsapp"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="Enter your WhatsApp number"
            className="h-14 text-lg rounded-xl border-gray-300"
            aria-label="WhatsApp number"
          />
        </div>
      </div>

      {!isValidForm && (
        <p className="text-red-500 text-sm mt-4">
          Please fill in all required fields before proceeding
        </p>
      )}
    </div>
  );
};

export default ContactInfoStep;
