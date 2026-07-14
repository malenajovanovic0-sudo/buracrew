import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { Check, Pencil, Plus, Star, Trash2 } from "lucide-react";
import React, { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { updateCharterInfo } from "@/integrations/supabase/util";
import { getCharterInfoById } from "@/integrations/supabase/util/charter";
import {
  deleteAccount
} from "@/integrations/supabase/util/skipper";
import { getProPrice, getProQuarterlyPrice, getSubscriptionStatus, ProPrice, redirectToCheckout, redirectToCustomerPortal, SubscriptionRow } from "@/integrations/supabase/util/subscription";
import { toast } from "sonner";

const SettingsTabContent = () => {
  const { user, logout, updateProfile, refreshUserData } = useAuth();

  const [profile, setProfile] = useState<any>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [proPrice, setProPrice] = useState<ProPrice | null>(null);
  const [quarterlyPrice, setQuarterlyPrice] = useState<ProPrice | null>(null);
  const [selectedInterval, setSelectedInterval] = useState<"month" | "quarter">("month");
  const [isPro, setIsPro] = useState(false);
  const [subscription, setSubscription] = useState<SubscriptionRow | null>(null);

  useEffect(() => {
    let cancelled = false;
    getProPrice().then((p) => { if (!cancelled) setProPrice(p); });
    getProQuarterlyPrice().then((p) => { if (!cancelled) setQuarterlyPrice(p); });
    if (user?.id) {
      getSubscriptionStatus(user.id).then((s) => {
        if (!cancelled) {
          setIsPro(s.isPro);
          setSubscription(s.subscription);
        }
      });
    }
    return () => { cancelled = true; };
  }, [user?.id]);

  const formatPrice = (price: ProPrice) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: price.currency.toUpperCase(),
      minimumFractionDigits: (price.amount / 100) % 1 === 0 ? 0 : 2,
    }).format(price.amount / 100);

  // When subscribed, show the price they actually pay (derived from their subscription's price_id),
  // not whatever the toggle is set to.
  const isQuarterlySubscription =
    isPro && !!subscription?.price_id && !!quarterlyPrice && subscription.price_id === quarterlyPrice.id;

  const activePrice = isPro
    ? (isQuarterlySubscription ? quarterlyPrice : proPrice)
    : (selectedInterval === "quarter" ? quarterlyPrice : proPrice);

  const intervalLabel = isPro
    ? (isQuarterlySubscription ? "3 months" : "month")
    : (selectedInterval === "quarter" ? "3 months" : "month");
  const proPriceDisplay = activePrice
    ? { amount: formatPrice(activePrice), interval: intervalLabel }
    : null;

  const quarterlySavingsPct =
    proPrice && quarterlyPrice
      ? Math.round(((proPrice.amount * 3 - quarterlyPrice.amount) / (proPrice.amount * 3)) * 100)
      : null;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") {
      toast.success("Welcome to Pro! Your subscription is now active.");
      refreshUserData?.();
      window.history.replaceState({}, "", window.location.pathname);
    } else if (params.get("checkout") === "cancelled") {
      toast.info("Checkout cancelled.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const handleUpgradeToPro = async () => {
    console.log("[Upgrade to Pro] clicked", { interval: selectedInterval });
    setCheckoutLoading(true);
    try {
      await redirectToCheckout(activePrice?.id);
    } catch (err: any) {
      console.error("[Upgrade to Pro] error:", err);
      if (err?.message === "Already subscribed") {
        toast.info("You already have an active Pro subscription.");
      } else {
        toast.error(err?.message || "Failed to start checkout. Please try again.");
      }
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    try {
      await redirectToCustomerPortal();
    } catch (err: any) {
      console.error("[Manage Subscription] error:", err);
      toast.error("Failed to open billing portal. Please try again.");
    }
  };

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!user?.id) return;

      if (user.role === "charter") {
        const charter = await getCharterInfoById(user.id);
        if (mounted) setProfile(charter);
      } else {
        setProfile(user);
      }
    };

    load();
    return () => { mounted = false; };
  }, [user?.id, user?.role]);

  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState<boolean>(true);

  // Change password dialog
  const [changePasswordDialogOpen, setChangePasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Change email dialog
  const [changeEmailDialogOpen, setChangeEmailDialogOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailChangeError, setEmailChangeError] = useState("");
  const [isChangingEmail, setIsChangingEmail] = useState(false);

  // change phone number dialog
  const [changePhoneDialogOpen, setChangePhoneDialogOpen] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [isChangingPhone, setIsChangingPhone] = useState(false);

  // Charter phone 
  const [editingPhoneIndex, setEditingPhoneIndex] = useState<number | null>(null);
  const [isAddingPhone, setIsAddingPhone] = useState(false);
  const [deletePhoneDialogOpen, setDeletePhoneDialogOpen] = useState(false);
  const [deletePhoneIndex, setDeletePhoneIndex] = useState<number | null>(null);
  const [isDeletingPhone, setIsDeletingPhone] = useState(false);

  // Change notification settings dialog
  const [changeNotificationDialogOpen, setChangeNotificationDialogOpen] = useState(false);
  const [newEmailNotifications, setNewEmailNotifications] = useState<boolean>(true);
  const [isChangingNotifications, setIsChangingNotifications] = useState(false);

  // Delete account dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  useEffect(() => {
    console.log(user?.email_notifications)
    setEmailNotifications(user?.email_notifications);
  }, [user]);

  const handleChangePassword = () => {
    setChangePasswordDialogOpen(true);
  };

  const confirmChangePassword = async () => {
    // Reset error
    setPasswordError("");

    // Validate passwords
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setPasswordError("All fields are required");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords don't match");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long");
      return;
    }

    setIsChangingPassword(true);
    try {
      // Import Supabase client for password update
      const { supabase } = await import("@/integrations/supabase/client");

      // Update password using Supabase
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        throw error;
      }

      toast.success("Password changed successfully");

      // Reset dialog state
      setChangePasswordDialogOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordError("");
    } catch (error: any) {
      console.error("Error changing password:", error);
      setPasswordError(error.message || "Failed to change password");
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Email change handlers
  const handleChangeEmail = () => {
    setNewEmail(user?.email || "");
    setChangeEmailDialogOpen(true);
  };

  const confirmChangeEmail = async () => {
    setEmailChangeError("");

    // Validate inputs
    if (!newEmail) {
      setEmailChangeError("Email address is required");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      setEmailChangeError("Please enter a valid email address");
      return;
    }

    if (newEmail === user?.email) {
      setEmailChangeError("New email must be different from current email");
      return;
    }

    setIsChangingEmail(true);
    try {
      // Update email directly
      await updateProfile({ email: newEmail });

      // Reset dialog state
      setChangeEmailDialogOpen(false);
      setNewEmail("");
      setEmailChangeError("");
    } catch (error: any) {
      console.error("Error changing email:", error);
      setEmailChangeError(error.message || "Failed to change email");
    } finally {
      setIsChangingEmail(false);
    }
  };

  // Phone change handlers
  const handleChangePhone = (index?: number) => {
    if (user?.role === "charter") {
      if (typeof index === "number") {
        // Editing an existing charter phone number
        setEditingPhoneIndex(index);
        setIsAddingPhone(false);
        setNewPhone(profile?.phone_numbers?.[index] ?? "");
      } else {
        // Adding a new charter phone number
        setEditingPhoneIndex(null);
        setIsAddingPhone(true);
        setNewPhone("");
      }
      setChangePhoneDialogOpen(true);
    } else {
      // Skippers
      setNewPhone(user?.phone_number ?? "");
      setEditingPhoneIndex(null);
      setIsAddingPhone(false);
      setChangePhoneDialogOpen(true);
    }
  };

  const handleDeletePhonePrompt = (index: number) => {
    setDeletePhoneIndex(index);
    setDeletePhoneDialogOpen(true);
  };

  const confirmDeletePhone = async () => {
    if (deletePhoneIndex === null || !profile?.phone_numbers) return;
    setIsDeletingPhone(true);
    try {
      const updated = [...profile.phone_numbers];
      updated.splice(deletePhoneIndex, 1);
      await updateCharterInfo(user!.id, { phone_numbers: updated });
      setProfile((p: any) => ({ ...(p || {}), phone_numbers: updated }));
      toast.success("Phone number removed");
      setDeletePhoneDialogOpen(false);
      setDeletePhoneIndex(null);
    } catch (error: any) {
      console.error("Error deleting phone:", error);
      toast.error(error.message || "Failed to remove phone number");
    } finally {
      setIsDeletingPhone(false);
    }
  };

  const confirmChangePhone = async () => {
    setPhoneError("");

    // Validate inputs
    if (!newPhone) {
      setPhoneError("Phone number is required");
      return;
    }

    setIsChangingPhone(true);
    try {
      if (user?.role === "charter") {
        const currentList: string[] = profile?.phone_numbers ?? [];
        let updated: string[];

        if (isAddingPhone) {
          // Adding a new number
          if (currentList.includes(newPhone)) {
            setPhoneError("This phone number already exists");
            setIsChangingPhone(false);
            return;
          }
          updated = [...currentList, newPhone];
        } else if (editingPhoneIndex !== null) {
          // Editing existing
          if (newPhone === currentList[editingPhoneIndex]) {
            setPhoneError("New phone must be different from current phone");
            setIsChangingPhone(false);
            return;
          }
          updated = [...currentList];
          updated[editingPhoneIndex] = newPhone;
        } else {
          updated = currentList;
        }

        await updateCharterInfo(user!.id, { phone_numbers: updated });
        setProfile((p: any) => ({ ...(p || {}), phone_numbers: updated }));
      } else {
        if (newPhone === user?.phone_number) {
          setPhoneError("New phone must be different from current phone");
          setIsChangingPhone(false);
          return;
        }
        await updateProfile({ phone_number: newPhone });
      }
      toast.success(isAddingPhone ? "Phone number added" : "Phone number updated successfully");

      // Reset dialog state
      setChangePhoneDialogOpen(false);
      setNewPhone("");
      setPhoneError("");
      setEditingPhoneIndex(null);
      setIsAddingPhone(false);
    } catch (error: any) {
      console.error("Error changing phone:", error);
      setPhoneError(error.message || "Failed to change phone number");
    } finally {
      setIsChangingPhone(false);
    }
  };

  // Notification change handlers
  const handleNotificationToggle = (newValue: boolean) => {
    setNewEmailNotifications(newValue);
    setChangeNotificationDialogOpen(true);
  };

  const confirmChangeNotifications = async () => {
    setIsChangingNotifications(true);
    try {
      await updateProfile({ email_notifications: newEmailNotifications });
      setEmailNotifications(newEmailNotifications);
      toast.success("Notification settings updated successfully");

      // Reset dialog state
      setChangeNotificationDialogOpen(false);
    } catch (error: any) {
      console.error("Error changing notifications:", error);
      toast.error("Failed to update notification settings");
    } finally {
      setIsChangingNotifications(false);
    }
  };

  const handleDeleteAccount = () => {
    setDeleteDialogOpen(true);
  };

  const confirmDeleteAccount = async () => {
    if (confirmEmail !== user?.email) {
      setEmailError("Email doesn't match your account email");
      return;
    }

    try {
      // Delete the user's account
      await deleteAccount(user?.id || "");
      toast.success("Account deleted successfully");

      // Reset dialog state
      setDeleteDialogOpen(false);
      setConfirmEmail("");
      setEmailError("");

      // Log the user out
      await logout();
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.error("Failed to delete account");
    }
  };

  const cardStyle: React.CSSProperties = {
    background: "#FFFFFF",
    border: "none",
    borderRadius: "18px",
    boxShadow: "0px 24px 60px rgba(11,31,53,0.08)",
    padding: "32px",
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: "22px",
    fontWeight: 650,
    letterSpacing: "-0.02em",
    color: "#0B1F35",
    marginBottom: "6px",
  };

  const sectionSubStyle: React.CSSProperties = {
    fontSize: "14px",
    fontWeight: 400,
    color: "#5D738A",
    lineHeight: 1.6,
    marginBottom: "22px",
  };

  const fieldLabelStyle: React.CSSProperties = {
    fontSize: "12px",
    fontWeight: 650,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: "#5D738A",
    marginBottom: "6px",
  };

  const fieldValueStyle: React.CSSProperties = {
    fontSize: "15px",
    fontWeight: 500,
    color: "#0B1F35",
    lineHeight: 1.4,
  };

  const helperTextStyle: React.CSSProperties = {
    fontSize: "14px",
    fontWeight: 400,
    color: "#5D738A",
    lineHeight: 1.6,
  };

  const primaryBtnStyle: React.CSSProperties = {
    background: "linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: 600,
    borderRadius: "12px",
    padding: "10px 16px",
    border: "none",
    boxShadow: "0px 10px 22px rgba(30,79,122,0.18)",
    cursor: "pointer",
    transition: "all 160ms ease",
  };

  const hoverPrimary = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.filter = "brightness(1.05)";
    e.currentTarget.style.transform = "translateY(-1px)";
  };
  const leavePrimary = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.filter = "none";
    e.currentTarget.style.transform = "none";
  };

  // All features for comparison table
  const standardFeatures = [
    { label: "Visible in skipper search", included: true },
    { label: "Receive booking requests", included: true },
    { label: "Priority placement in browse", included: false },
    { label: "Pro badge on profile", included: false },
    { label: "First in matching results", included: false },
  ];

  const proFeatures = [
    { label: "Visible in skipper search", included: true, pro: false },
    { label: "Receive booking requests", included: true, pro: false },
    { label: "Priority placement in browse", included: true, pro: true },
    { label: "Pro badge on profile", included: true, pro: true },
    { label: "First in matching results", included: true, pro: true },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px", paddingBottom: "32px" }}>
      <h2 className="text-xl font-semibold mb-4 md:hidden" style={{ color: "#0B1F35" }}>Settings</h2>

      {/* Account Information */}
      <div style={cardStyle}>
        <div style={sectionTitleStyle}>Account Information</div>
        <div style={sectionSubStyle}>Update your account details and contact information</div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* Email Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between" style={{ padding: "18px 0", borderBottom: "1px solid #EEF3FA" }}>
            <div>
              <div style={fieldLabelStyle}>Email Address</div>
              <div style={fieldValueStyle}>{user?.email || "No email set"}</div>
            </div>
            <div className="flex sm:justify-end sm:min-w-[180px] mt-3 sm:mt-0">
              <button style={primaryBtnStyle} onMouseEnter={hoverPrimary} onMouseLeave={leavePrimary} onClick={handleChangeEmail}>
                Change Email
              </button>
            </div>
          </div>

          {/* Phone Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between" style={{ padding: "18px 0", borderBottom: "1px solid #EEF3FA" }}>
            <div style={{ flex: 1 }}>
              <div style={fieldLabelStyle}>Phone Numbers</div>
              {user?.role === "charter" ? (
                <>
                  {profile?.phone_numbers && profile.phone_numbers.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "4px" }}>
                      {profile.phone_numbers.map((phone: string, idx: number) => (
                        <div key={idx} style={{
                          background: "#F5F9FF",
                          border: "1px solid #D9E5F3",
                          borderRadius: "14px",
                          padding: "14px 16px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}>
                          <span style={fieldValueStyle}>{phone}</span>
                          <div style={{ display: "flex", gap: "4px" }}>
                            <button
                              onClick={() => handleChangePhone(idx)}
                              style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", color: "rgba(11,31,53,0.65)", transition: "color 160ms" }}
                              onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(30,79,122,0.9)"; }}
                              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(11,31,53,0.65)"; }}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeletePhonePrompt(idx)}
                              style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", color: "rgba(11,31,53,0.55)", transition: "color 160ms" }}
                              onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(11,31,53,0.85)"; }}
                              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(11,31,53,0.55)"; }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: "15px", fontWeight: 500, color: "rgba(11,31,53,0.45)", fontStyle: "normal" }}>No phone numbers added</div>
                  )}
                </>
              ) : (
                <div style={fieldValueStyle}>{user?.phone_number || <span style={{ color: "rgba(11,31,53,0.45)" }}>No phone numbers added</span>}</div>
              )}
            </div>
            <div className="flex sm:justify-end sm:min-w-[180px] sm:self-start mt-3 sm:mt-0 sm:pt-[20px]">
              <button
                onClick={() => handleChangePhone()}
                style={{
                  background: "transparent",
                  color: "#1E4F7A",
                  border: "1px solid rgba(30,79,122,0.35)",
                  borderRadius: "12px",
                  padding: "10px 16px",
                  fontSize: "14px",
                  fontWeight: 650,
                  cursor: "pointer",
                  transition: "all 160ms ease",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(45,108,163,0.08)"; e.currentTarget.style.borderColor = "rgba(30,79,122,0.55)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(30,79,122,0.35)"; }}
              >
                <Plus className="h-3.5 w-3.5" /> Add Phone
              </button>
            </div>
          </div>

          {/* Notifications Row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 0" }}>
            <div>
              <div style={fieldLabelStyle}>Email Notifications</div>
              <div style={{ fontSize: "15px", fontWeight: 500, color: "#0B1F35", lineHeight: 1.4 }}>Receive notifications via email</div>
            </div>
            <div style={{ minWidth: "180px", display: "flex", justifyContent: "flex-end" }}>
              <Switch
                className="data-[state=checked]:bg-[#2D6CA3] data-[state=unchecked]:bg-[rgba(11,31,53,0.15)]"
                checked={emailNotifications}
                onCheckedChange={handleNotificationToggle}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Security */}
      <div style={cardStyle}>
        <div style={sectionTitleStyle}>Security</div>
        <div style={sectionSubStyle}>Manage your account security and password</div>

        <div className="flex items-center justify-between">
          <div>
            <div style={fieldLabelStyle}>Password</div>
            <div style={helperTextStyle}>Change your account password</div>
          </div>
          <button style={primaryBtnStyle} onMouseEnter={hoverPrimary} onMouseLeave={leavePrimary} onClick={handleChangePassword}>
            Change Password
          </button>
        </div>
      </div>

      {/* Subscription — skippers only */}
      {user?.role === "skipper" && (
        <div style={{
          background: "#FFFFFF",
          border: "none",
          borderRadius: "18px",
          boxShadow: "0px 24px 60px rgba(11,31,53,0.08)",
          overflow: "hidden",
        }}>
          {/* Dark header banner */}
          <div style={{
            background: "linear-gradient(135deg, #0B1F35 0%, #1E3A5F 100%)",
            padding: "24px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{
                width: "52px", height: "52px", borderRadius: "14px",
                background: "rgba(255,255,255,0.1)",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <Star style={{ width: "22px", height: "22px", color: "#C9A84C", fill: "#C9A84C" }} />
              </div>
              <div>
                <div style={{ fontSize: "20px", fontWeight: 700, color: "#FFFFFF", letterSpacing: "-0.01em" }}>Pro Membership</div>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", marginTop: "3px" }}>
                  Priority placement · More requests
                </div>
              </div>
            </div>
            <div style={{
              background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "12px", padding: "10px 18px", textAlign: "center", flexShrink: 0,
            }}>
              <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.08em", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", marginBottom: "3px" }}>Current Plan</div>
              <div style={{ fontSize: "16px", fontWeight: 700, color: "#FFFFFF" }}>
                {isPro ? "Pro" : "Standard (Free)"}
              </div>
            </div>
          </div>

          {/* Plan cards */}
          <div style={{ padding: "24px 28px", background: "#F4F7FB" }}>
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>

              {/* Standard Plan */}
              <div style={{
                flex: "1 1 240px", background: "#FFFFFF",
                border: "2px solid #E2EAF4", borderRadius: "16px",
                padding: "24px", display: "flex", flexDirection: "column", gap: "16px",
              }}>
                <div>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#0B1F35" }}>Standard</div>
                  <div style={{ marginTop: "8px" }}>
                    <span style={{ fontSize: "32px", fontWeight: 800, color: "#0B1F35" }}>€0</span>
                    <span style={{ fontSize: "14px", color: "#5D738A", marginLeft: "6px" }}>/ month</span>
                  </div>
                  <div style={{ fontSize: "13px", color: "#5D738A", marginTop: "4px" }}>
                    {isPro ? "Previous plan" : "Your current plan"}
                  </div>
                </div>
                <ul style={{ display: "flex", flexDirection: "column", gap: "10px", listStyle: "none", padding: 0, margin: 0 }}>
                  {standardFeatures.map((feature) => (
                    <li key={feature.label} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px" }}>
                      {feature.included ? (
                        <>
                          <Check style={{ width: "15px", height: "15px", color: "#2D6CA3", flexShrink: 0 }} />
                          <span style={{ color: "#0B1F35" }}>{feature.label}</span>
                        </>
                      ) : (
                        <>
                          <span style={{ width: "15px", height: "15px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <span style={{ width: "10px", height: "2px", background: "rgba(11,31,53,0.25)", borderRadius: "2px", display: "block" }} />
                          </span>
                          <span style={{ color: "rgba(11,31,53,0.35)" }}>{feature.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
                <button disabled style={{
                  marginTop: "auto", background: "#F0F4FA", color: "rgba(11,31,53,0.4)",
                  border: "none", borderRadius: "12px", padding: "12px 16px",
                  fontSize: "14px", fontWeight: 600, cursor: "default", width: "100%",
                }}>
                  {isPro ? "Previous plan" : "Current plan"}
                </button>
              </div>

              {/* Pro Plan — gold badge always visible, text changes based on isPro */}
              <div style={{ flex: "1 1 240px", position: "relative" }}>
                <div style={{
                  position: "absolute", top: "-12px", left: "50%", transform: "translateX(-50%)",
                  background: "#C9A84C", color: "#FFFFFF", fontSize: "11px", fontWeight: 700,
                  letterSpacing: "0.06em", textTransform: "uppercase", borderRadius: "20px",
                  padding: "4px 14px", whiteSpace: "nowrap", zIndex: 1,
                }}>
                  {isPro ? "Current Plan" : "Recommended"}
                </div>
                <div style={{
                  background: "#FFFBF0", border: "2px solid #C9A84C", borderRadius: "16px",
                  padding: "24px", display: "flex", flexDirection: "column", gap: "16px", height: "100%",
                }}>
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: 700, color: "#0B1F35" }}>Pro</div>

                    {!isPro && (
                      <div
                        style={{
                          marginTop: "12px",
                          display: "inline-flex",
                          background: "rgba(11,31,53,0.06)",
                          borderRadius: "10px",
                          padding: "3px",
                          gap: "2px",
                        }}
                      >
                        {(["month", "quarter"] as const).map((interval) => {
                          const active = selectedInterval === interval;
                          const disabled = interval === "quarter" && !quarterlyPrice;
                          return (
                            <button
                              key={interval}
                              type="button"
                              onClick={() => !disabled && setSelectedInterval(interval)}
                              disabled={disabled}
                              style={{
                                background: active ? "#FFFFFF" : "transparent",
                                color: disabled ? "rgba(11,31,53,0.35)" : active ? "#0B1F35" : "#5D738A",
                                border: "none",
                                borderRadius: "8px",
                                padding: "6px 12px",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: disabled ? "not-allowed" : active ? "default" : "pointer",
                                boxShadow: active ? "0 1px 3px rgba(11,31,53,0.1)" : "none",
                                transition: "all 160ms ease",
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                              }}
                            >
                              {interval === "month" ? "Monthly" : "3 months"}
                              {interval === "quarter" && quarterlySavingsPct !== null && quarterlySavingsPct > 0 && (
                                <span
                                  style={{
                                    background: "#C9A84C",
                                    color: "#FFFFFF",
                                    fontSize: "10px",
                                    fontWeight: 700,
                                    borderRadius: "6px",
                                    padding: "1px 6px",
                                    letterSpacing: "0.02em",
                                  }}
                                >
                                  Save {quarterlySavingsPct}%
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div style={{ marginTop: "8px" }}>
                      <span style={{ fontSize: "32px", fontWeight: 800, color: "#0B1F35" }}>
                        {proPriceDisplay?.amount ?? "—"}
                      </span>
                      <span style={{ fontSize: "14px", color: "#5D738A", marginLeft: "6px" }}>
                        / {proPriceDisplay?.interval ?? "month"}
                      </span>
                    </div>
                  </div>
                  <ul style={{ display: "flex", flexDirection: "column", gap: "10px", listStyle: "none", padding: 0, margin: 0 }}>
                    {proFeatures.map((feature) => (
                      <li key={feature.label} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px" }}>
                        {feature.pro ? (
                          <>
                            <Star style={{ width: "15px", height: "15px", color: "#C9A84C", fill: "#C9A84C", flexShrink: 0 }} />
                            <span style={{ color: "#0B1F35", fontWeight: 700 }}>{feature.label}</span>
                          </>
                        ) : (
                          <>
                            <Check style={{ width: "15px", height: "15px", color: "#2D6CA3", flexShrink: 0 }} />
                            <span style={{ color: "#0B1F35" }}>{feature.label}</span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                  {/* Subscription status info — shown when Pro */}
                  {isPro && subscription && subscription.source !== "manual" && (
                    <div style={{
                      background: subscription.cancel_at_period_end ? "rgba(220,120,40,0.08)" : "rgba(45,108,163,0.06)",
                      border: `1px solid ${subscription.cancel_at_period_end ? "rgba(220,120,40,0.2)" : "rgba(45,108,163,0.15)"}`,
                      borderRadius: "10px",
                      padding: "12px 14px",
                      fontSize: "13px",
                      color: "#0B1F35",
                    }}>
                      {subscription.cancel_at_period_end ? (
                        <span>
                          <span style={{ fontWeight: 600, color: "#B45309" }}>Cancelling</span>
                          {" — your Pro access expires on "}
                          <span style={{ fontWeight: 600 }}>
                            {new Date(subscription.current_period_end!).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                          </span>
                        </span>
                      ) : (
                        <span>
                          {"Renews on "}
                          <span style={{ fontWeight: 600 }}>
                            {new Date(subscription.current_period_end!).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                          </span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Manual grant — branded card replacing the manage button */}
                  {isPro && subscription?.source === "manual" && (
                    <div style={{
                      marginTop: "auto",
                      background: "linear-gradient(135deg, #FFFBF0 0%, #FFF6DC 100%)",
                      border: "1px solid rgba(201,168,76,0.35)",
                      borderRadius: "14px",
                      padding: "16px 18px",
                      boxShadow: "0px 4px 12px rgba(201,168,76,0.12)",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                        <div style={{
                          width: "32px", height: "32px", borderRadius: "50%",
                          background: "linear-gradient(135deg, #C9A84C 0%, #E6C255 100%)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "16px", color: "#FFFFFF", fontWeight: 700,
                          boxShadow: "0px 2px 6px rgba(201,168,76,0.35)",
                        }}>
                          ★
                        </div>
                        <div style={{ fontSize: "14px", fontWeight: 700, color: "#5C4514" }}>
                          Complimentary Pro Access
                        </div>
                      </div>
                      <div style={{ fontSize: "13px", color: "#0B1F35", lineHeight: 1.55 }}>
                        Granted by the BuraCrew team. Your Pro access is active until <br /> {" "}
                        <span style={{ fontWeight: 700 }}>
                          {new Date(subscription.current_period_end!).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                        </span>
                        .
                      </div>
                    </div>
                  )}

                  {/* Buttons — hide manage button for manually granted Pro */}
                  {!(isPro && subscription?.source === "manual") && (
                    <div style={{ display: "flex", gap: "10px", marginTop: "auto" }}>
                      <button
                        type="button"
                        disabled={checkoutLoading}
                        onClick={isPro ? handleManageSubscription : handleUpgradeToPro}
                        style={{
                          flex: 1,
                          background: "linear-gradient(135deg, #C9A84C 0%, #E6C255 100%)",
                          color: "#FFFFFF", border: "none", borderRadius: "12px",
                          padding: "13px 16px", fontSize: "15px", fontWeight: 700,
                          cursor: checkoutLoading ? "wait" : "pointer",
                          transition: "all 160ms ease",
                          boxShadow: "0px 8px 20px rgba(201,168,76,0.35)",
                          opacity: checkoutLoading ? 0.75 : 1,
                        }}
                        onMouseEnter={(e) => { if (!checkoutLoading) { e.currentTarget.style.filter = "brightness(1.06)"; e.currentTarget.style.transform = "translateY(-1px)"; } }}
                        onMouseLeave={(e) => { e.currentTarget.style.filter = "none"; e.currentTarget.style.transform = "none"; }}
                      >
                        {checkoutLoading ? "Loading..." : isPro ? "Manage Subscription" : "Upgrade to Pro →"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Data Management */}
      <div style={cardStyle}>
        <div style={sectionTitleStyle}>Data Management</div>
        <p style={{ ...sectionSubStyle, maxWidth: "72ch", lineHeight: 1.7 }}>
          You can request a copy of your data or delete your account. Deleting
          your account will remove all of your information from our systems.
        </p>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", marginTop: "18px" }}>
          <button
            style={{
              background: "transparent", color: "#1E4F7A",
              border: "1px solid rgba(30,79,122,0.35)", borderRadius: "12px",
              padding: "10px 16px", fontSize: "14px", fontWeight: 600,
              cursor: "pointer", transition: "all 160ms ease",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(45,108,163,0.08)"; e.currentTarget.style.borderColor = "rgba(30,79,122,0.55)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(30,79,122,0.35)"; e.currentTarget.style.transform = "none"; }}
          >
            Download My Data
          </button>
          <button
            onClick={handleDeleteAccount}
            style={{
              background: "rgba(11,31,53,0.06)", color: "rgba(11,31,53,0.75)",
              border: "1px solid rgba(11,31,53,0.18)", borderRadius: "12px",
              padding: "10px 16px", fontSize: "14px", fontWeight: 650,
              cursor: "pointer", transition: "all 160ms ease",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(180,35,35,0.08)"; e.currentTarget.style.borderColor = "rgba(180,35,35,0.28)"; e.currentTarget.style.color = "rgba(180,35,35,0.85)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(11,31,53,0.06)"; e.currentTarget.style.borderColor = "rgba(11,31,53,0.18)"; e.currentTarget.style.color = "rgba(11,31,53,0.75)"; e.currentTarget.style.transform = "none"; }}
          >
            Delete Account
          </button>
        </div>
      </div>

      {/* Change Password Dialog */}
      <Dialog open={changePasswordDialogOpen} onOpenChange={setChangePasswordDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>Enter your current password and choose a new one.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input id="current-password" type="password" value={currentPassword}
                onChange={(e) => { setCurrentPassword(e.target.value); setPasswordError(""); }}
                placeholder="Enter your current password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type="password" value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setPasswordError(""); }}
                placeholder="Enter your new password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-new-password">Confirm New Password</Label>
              <Input id="confirm-new-password" type="password" value={confirmNewPassword}
                onChange={(e) => { setConfirmNewPassword(e.target.value); setPasswordError(""); }}
                placeholder="Confirm your new password" />
            </div>
            {passwordError && <p className="text-sm text-destructive">{passwordError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setChangePasswordDialogOpen(false); setCurrentPassword(""); setNewPassword(""); setConfirmNewPassword(""); setPasswordError(""); }} disabled={isChangingPassword}>Cancel</Button>
            <Button onClick={confirmChangePassword} disabled={isChangingPassword}>{isChangingPassword ? "Changing..." : "Change Password"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Account</DialogTitle>
            <DialogDescription>This action cannot be undone. Your account and all associated data will be permanently deleted.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="confirm-email" className="text-sm font-medium">Please enter your email address to confirm deletion</Label>
            <Input id="confirm-email" type="email" value={confirmEmail}
              onChange={(e) => { setConfirmEmail(e.target.value); setEmailError(""); }}
              placeholder={user?.email || "your.email@example.com"} className="mt-2" />
            {emailError && <p className="text-sm text-destructive mt-1">{emailError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDeleteDialogOpen(false); setConfirmEmail(""); setEmailError(""); }}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDeleteAccount}>Confirm Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Email Dialog */}
      <Dialog open={changeEmailDialogOpen} onOpenChange={setChangeEmailDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Email Address</DialogTitle>
            <DialogDescription>Enter your new email address.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-email">New Email Address</Label>
              <Input id="new-email" type="email" value={newEmail}
                onChange={(e) => { setNewEmail(e.target.value); setEmailChangeError(""); }}
                placeholder="Enter your new email address" />
            </div>
            <p className="text-sm text-muted-foreground">
              You'll receive a confirmation link on both your old and new email, confirm both for the change to take effect.
            </p>
            {emailChangeError && (
              <p className="text-sm text-destructive">{emailChangeError}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setChangeEmailDialogOpen(false); setNewEmail(""); setEmailChangeError(""); }} disabled={isChangingEmail}>Cancel</Button>
            <Button onClick={confirmChangeEmail} disabled={isChangingEmail}>{isChangingEmail ? "Changing..." : "Change Email"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change / Add Phone Dialog */}
      <Dialog open={changePhoneDialogOpen} onOpenChange={setChangePhoneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isAddingPhone ? "Add Phone Number" : "Edit Phone Number"}</DialogTitle>
            <DialogDescription>{isAddingPhone ? "Enter the new phone number to add." : "Update the phone number."}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-phone">Phone Number</Label>
              <Input id="new-phone" type="tel" value={newPhone}
                onChange={(e) => { setNewPhone(e.target.value); setPhoneError(""); }}
                placeholder="Enter phone number" />
            </div>
            {phoneError && <p className="text-sm text-destructive">{phoneError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setChangePhoneDialogOpen(false); setNewPhone(""); setPhoneError(""); setEditingPhoneIndex(null); setIsAddingPhone(false); }} disabled={isChangingPhone}>Cancel</Button>
            <Button onClick={confirmChangePhone} disabled={isChangingPhone}>{isChangingPhone ? "Saving..." : isAddingPhone ? "Add Phone" : "Save Changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Phone Confirmation Dialog (Charter) */}
      <Dialog open={deletePhoneDialogOpen} onOpenChange={setDeletePhoneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Phone Number</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-medium">{deletePhoneIndex !== null ? profile?.phone_numbers?.[deletePhoneIndex] : ""}</span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDeletePhoneDialogOpen(false); setDeletePhoneIndex(null); }} disabled={isDeletingPhone}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDeletePhone} disabled={isDeletingPhone}>{isDeletingPhone ? "Removing..." : "Remove"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Notification Settings Dialog */}
      <Dialog open={changeNotificationDialogOpen} onOpenChange={setChangeNotificationDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Notification Change</DialogTitle>
            <DialogDescription>
              {newEmailNotifications
                ? "Do you want to enable email notifications? You will receive updates about your account and bookings via email."
                : "Do you want to disable email notifications? You will stop receiving email updates about your account and bookings."
              }
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setChangeNotificationDialogOpen(false); }} disabled={isChangingNotifications}>Cancel</Button>
            <Button onClick={confirmChangeNotifications} disabled={isChangingNotifications}>{isChangingNotifications ? "Saving..." : (newEmailNotifications ? "Enable" : "Disable")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SettingsTabContent;