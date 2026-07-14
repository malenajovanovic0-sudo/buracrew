import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { LogbookProvider } from "./contexts/LogbookContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import ConfirmEmail from "./pages/auth/ConfirmEmail";
import SkipperDashboard from "./pages/dashboard/SkipperDashboard";
import CharterDashboard from "./pages/dashboard/CharterDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ProfileSetupSkipper from "./pages/auth/ProfileSetupSkipper";
import ProfileSetupCharter from "./pages/auth/ProfileSetupCharter";
import CharterProfileSetupSoon from "./pages/auth/CharterProfileSetupSoon";
import SearchCrew from "./pages/search/SearchCrew";
import Protected from "./components/auth/Protected";
import AdminRoute from "./components/auth/AdminRoute";
import CharterPartners from "./pages/CharterPartners";
import PaymentPage from "./pages/bookings/PaymentPage";
import ProfilePage from "./pages/profile/ProfilePage";
import SharedProfilePage from "./pages/profile/SharedProfilePage";
import SkipperProfilePage from "./pages/profile/SkipperProfilePage";
import SharedSkipperLogbookPage from "./pages/profile/SharedSkipperLogbookPage";
import CharterProfile from "./pages/profile/CharterProfile";
import GuestPreferenceForm from "./pages/GuestPreferenceForm";
import HowItWorks from "./pages/HowItWorks";
import ComingSoon from "./pages/ComingSoon";
import { ReactElement } from "react";
import SettingsPage from "./pages/settings/SettingsPage";

interface User {
  email: string | null;
  role: string;
}

interface ProtectedChildrenProps {
  user: User;
}

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <LogbookProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/confirm-email" element={<ConfirmEmail />} />
              <Route path="/coming-soon" element={<ComingSoon />} />

              {/* Profile setup routes */}
              <Route
                path="/profile-setup-skipper"
                element={
                  <Protected>
                    {({ user }: ProtectedChildrenProps): ReactElement => (
                      <ProfileSetupSkipper />
                    )}
                  </Protected>
                }
              />
              <Route
                path="/profile-setup-charter"
                element={
                  <Protected>
                    {({ user }: ProtectedChildrenProps): ReactElement => (
                      <ProfileSetupCharter />
                    )}
                  </Protected>
                }
              />
              <Route
                path="/charter-profile-setup-soon"
                element={<CharterProfileSetupSoon />}
              />
              <Route
                path="/search/crew"
                element={
                  <Protected>
                    {
                      ({ user }: ProtectedChildrenProps): ReactElement => (
                        <SearchCrew />
                      )
                      /*
                      user?.role === "admin" ? (
                        <SearchCrew />
                      ) : (
                        <Navigate to="/coming-soon" replace />
                      )*/
                    }
                  </Protected>
                }
              />
              <Route path="/charter-partners" element={<CharterPartners />} />
              <Route path="/how-it-works" element={<HowItWorks />} />

              {/* Protected Profile Route */}
              <Route
                path="/profile"
                element={
                  <Protected>
                    {({ user }: ProtectedChildrenProps): ReactElement => (
                      user?.role === "skipper" ? (
                        <ProfilePage />
                      ) : (
                        <CharterProfile />
                      )
                    )}
                  </Protected>
                }
              />

              {/* Shared Profile - Accessible without login */}
              <Route
                path="/shared-profile/:shareToken"
                element={<SharedProfilePage />}
              />

              {/* Mock Profile Page - Accessible without login */}
              <Route
                path="/skipper/:id"
                element={<SkipperProfilePage />}
              />

              {/* Shared Logbook - Accessible without login */}
              <Route
                path="/skipper/:id/logbook"
                element={<SharedSkipperLogbookPage />}
              />

              {/* Guest Preference Form - Accessible without login */}
              <Route
                path="/guest-form/:formId?"
                element={<GuestPreferenceForm />}
              />

              {/* Protected routes with role-specific guards */}
              <Route
                path="/dashboard/skipper"
                element={
                  <Protected skipperOnly>
                    {({ user }: ProtectedChildrenProps): ReactElement => {
                      // Simply render the dashboard without any checks
                      // This bypasses the Coming Soon page completely for development
                      return <SkipperDashboard />;
                    }}
                  </Protected>
                }
              />
              <Route
                path="/dashboard/charter"
                element={
                  // <Navigate to='/profile' replace/>
                  <Protected charterOnly>
                    {({ user }: ProtectedChildrenProps): ReactElement => {
                      // Simply render the dashboard without any checks
                      // This bypasses the Coming Soon page completely for development
                      // coming soon
                      // return <ComingSoon />;
                      // redirect to CharterDashboard
                      return <CharterDashboard />;
                    }}
                  </Protected>
                }
              />

              <Route
                path="/dashboard/admin"
                element={
                  <Protected>
                    {({ user }: ProtectedChildrenProps): ReactElement => {
                      // Simply render the dashboard without any checks
                      // This bypasses the Coming Soon page completely for development
                      return <AdminDashboard />;
                    }}
                  </Protected>
                }
              />

              <Route
                path="/dashboard/settings"
                element={
                  <Protected>
                    {(): ReactElement => <SettingsPage />}
                  </Protected>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </LogbookProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
