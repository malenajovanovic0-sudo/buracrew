
import { UserRole } from "@/contexts/AuthContext";

export const INITIAL_FORM_STATE = {
  email: "",
  password: "",
  confirmPassword: "",
  name: "",
  role: "skipper" as UserRole,
  referralCode: "",
  phone: "",
};
