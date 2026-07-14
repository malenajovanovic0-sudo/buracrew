import AdminBroadcastHistory from "@/components/admin/AdminBroadcastHistory";
import AdminMessagesInbox from "@/components/admin/AdminMessagesInbox";
import AdminMessageSystem from "@/components/admin/AdminMessageSystem";
import UserDetailDialog from "@/components/admin/UserDetailDialog";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  checkAdditionalInfoCompletion,
  checkBasicInfoCompletion,
  checkLicensesCompletion,
  checkPersonalInfoCompletion,
  checkProfessionalInfoCompletion,
} from "@/components/profile-setup/editProfileCard.tsx";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import {
  deleteReferralCode,
  fetchAllUsers,
  fetchReferralCodes,
  fetchReferredUsers,
  generateReferralCode,
  toggleReferralCodeStatus,
} from "@/integrations/supabase/util/admin";
import { supabaseAdmin } from "@/integrations/supabase/client";
import { backfillCompressProfilePhotos, backfillProfilePhotoPaths, getProfilePhotoUrl } from "@/integrations/supabase/util/skipper";
import { hasFileType, listUserFiles } from "@/utils/fileUtils.ts";
import { getMissingProfileFields } from "@/utils/getMissingProfileFields";
import { format } from "date-fns";
import {
  BarChart,
  Copy,
  Gift,
  LogOut,
  MessageSquare,
  Plus,
  ChevronDown,
  Settings,
  Shield,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [referralCodes, setReferralCodes] = useState([]);
  const [referredUsers, setReferredUsers] = useState([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(
    () => new URLSearchParams(window.location.search).get("tab") ?? "overview"
  );
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [isBackfilling, setIsBackfilling] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressProgress, setCompressProgress] = useState<string | null>(null);
  const [promoterName, setPromoterName] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [codeToDelete, setCodeToDelete] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isUserDetailOpen, setIsUserDetailOpen] = useState(false);
  const [skipperFilters, setSkipperFilters] = useState<Set<string>>(new Set());
  const [searchParams, setSearchParams] = useSearchParams();
  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [codes, referred, allUsers] = await Promise.all([
          fetchReferralCodes(),
          fetchReferredUsers(),
          fetchAllUsers(),
        ]);

        const { data: subs } = await supabaseAdmin
          .from("subscriptions")
          .select("user_id, status, current_period_end")
          .in("status", ["active", "trialing"]);
        const proUserIds = new Set<string>(
          (subs ?? [])
            .filter(
              (s: any) =>
                s.current_period_end &&
                new Date(s.current_period_end) > new Date()
            )
            .map((s: any) => s.user_id)
        );

        // Add profile photos, skipper_info and look in storage bucket for files
        const usersWithExtras = await Promise.all(
          allUsers.map(async (u: any) => {
            const [photoUrl, files] = await Promise.all([
              getProfilePhotoUrl(u.id),
              listUserFiles(u.id),
            ]);

            const documentUrls: Record<string, string> = {};

            if (photoUrl) {
              documentUrls["profile_photo"] = photoUrl;
            }
            if (hasFileType(files, "proof_of_id")) {
              documentUrls["proof_of_id"] = "true";
            }
            if (hasFileType(files, "proof_of_id_back")) {
              documentUrls["proof_of_id_back"] = "true";
            }
            // I'll include these if we want these optional files to be shown as missing as well after the meeting
            // if (hasFileType(files, "license")) {
            //   documentUrls["license"] = "true";
            // }
            // if (hasFileType(files, "logbook")) {
            //   documentUrls["logbook"] = "true";
            // }
            // if (hasFileType(files, "testimonial")) {
            //   documentUrls["testimonial"] = "true";
            // }
            // if (hasFileType(files, "insurance")) {
            //   documentUrls["insurance"] = "true";
            // }

            return {
              ...u,
              profilePhotoUrl: photoUrl,
              documentUrls,
              // minimal documents array used by the check*Completion helpers
              documents: (files || []).map((file: any) => ({
                type: file.type,
              })),
            };
          })
        );

        // compute missing_fields for each user using getMissingProfileFields
        const enrichedUsers = usersWithExtras
          .filter((u) => u.role !== "admin")
          .map((u) => {
            const { required: missing_fields, optional: optional_missing_fields } =
              getMissingProfileFields(u, u.documentUrls ?? {});

            // Build the object expected by the check*Completion helpers
            const skipperData = u.role === "skipper" && u.skipper_info
              ? {
                ...u.skipper_info,
                documents: u.documents || [],
              }
              : null;

            let completion_percentage: number | null = null;

            if (skipperData) {
              const checks = [
                checkBasicInfoCompletion(skipperData),
                checkPersonalInfoCompletion(skipperData),
                checkProfessionalInfoCompletion(skipperData),
                checkLicensesCompletion(skipperData),
                checkAdditionalInfoCompletion(skipperData),
              ];

              let completedSections = checks.filter(Boolean).length;

              // if available dates is missing it count as an entire section missing
              if (
                missing_fields.includes("Available Dates") &&
                completedSections === checks.length
              ) {
                completedSections -= 1;
              }
              completion_percentage = Math.round(
                (completedSections / checks.length) * 100
              );
              if (missing_fields.length === 0) {
                completion_percentage = 100;
              }
            }
            return {
              ...u,
              missing_fields,
              optional_missing_fields,
              profile_complete: missing_fields.length === 0,
              completion_percentage,
              isPro: proUserIds.has(u.id),
            };
          });


        setReferralCodes(codes);
        setReferredUsers(referred);
        setUsers(enrichedUsers);
        // console.log("Users state after setting:", allUsers);
      } catch (error) {
        console.error("Error loading data:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setIsLoadingUsers(false);
      }
    };

    loadData();
  }, []);

  // keep tab in URL so reload restores the active tab; clear "to" param when leaving messages
  useEffect(() => {
    setSearchParams(
      (params) => {
        params.set("tab", activeTab);
        if (activeTab !== "messages") {
          params.delete("to");
        }
        return params;
      },
      { replace: true }
    );
  }, [activeTab, setSearchParams]);

  if (!user) return null;
  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleGenerateCode = async () => {
    if (!promoterName) {
      toast.error("Please enter a promoter name");
      return;
    }
    setIsGeneratingCode(true);
    try {
      await generateReferralCode(promoterName);
      const updatedCodes = await fetchReferralCodes();
      setReferralCodes(updatedCodes);
      setPromoterName("");
      toast.success("Referral code generated successfully");
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Failed to generate referral code");
    } finally {
      setIsGeneratingCode(false);
    }
  };
  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Code ${code} copied to clipboard`);
  };

  const handleToggleReferralCodeStatus = async (codeString: string) => {
    try {
      const codeObj = referralCodes.find((c) => c.code === codeString);
      if (!codeObj) {
        toast.error("Referral code not found");
        return;
      }
      const newState = !codeObj.active;
      await toggleReferralCodeStatus(codeString, newState);
      const updatedCodes = await fetchReferralCodes();
      setReferralCodes(updatedCodes);
      toast.success("Referral code status updated successfully");
    } catch (error) {
      toast.error("Failed to update code status");
    }
  };

  const handleDeleteCode = async () => {
    if (codeToDelete) {
      try {
        await deleteReferralCode(codeToDelete);
        const updatedCodes = await fetchReferralCodes();
        setReferralCodes(updatedCodes);
        toast.success("Referral code deleted successfully");
        setDeleteDialogOpen(false);
        setCodeToDelete(null);
      } catch (error) {
        toast.error("Failed to delete referral code");
      }
    }
  };

  const confirmDelete = (id: string) => {
    setCodeToDelete(id);
    setDeleteDialogOpen(true);
  };


  const renderUserGrid = (usersToRender: any[]) => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {usersToRender.map((user) => (
          <div
            key={user.id}
            className="p-4 border rounded-lg space-y-2 cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => {
              setSelectedUser(user);
              setIsUserDetailOpen(true);
            }}
          >
            <div className="flex items-center justify-between">
              {/* Profile photo to the left of the name */}
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  {user.profilePhotoUrl ? (
                    <AvatarImage
                      src={user.profilePhotoUrl}
                      alt={user.name || user.email}
                    />
                  ) : user.avatar ? (
                    <AvatarImage
                      src={user.avatar}
                      alt={user.name || user.email}
                    />
                  ) : (
                    <AvatarFallback>
                      {getInitials(user.name || user.email)}
                    </AvatarFallback>
                  )}
                </Avatar>
                <span className="font-medium">
                  {user.name || user.email}
                </span>
              </div>
              <Badge
                variant={
                  user.role === "admin" ? "default" : "secondary"
                }
              >
                {user.role}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchParams({
                    tab: "messages",
                    to: user.id,
                  });
                  setActiveTab("messages");
                }}
              >
                <MessageSquare className="h-4 w-4 mr-1" />
                Message
              </Button>
            </div>
            <div className="text-sm text-muted-foreground">
              {user.email}
            </div>
            <div className="text-sm text-muted-foreground">
              Joined:{" "}
              {format(new Date(user.created_at), "MMM d, yyyy")}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant={
                  typeof user.completion_percentage === "number"
                    ? user.completion_percentage === 100 &&
                      (!user.missing_fields || user.missing_fields.length === 0)
                      ? "success"
                      : "secondary"
                    : user.missing_fields?.length === 0
                      ? "success"
                      : "secondary"
                }
              >
                {typeof user.completion_percentage === "number"
                  ? user.missing_fields && user.missing_fields.length > 0
                    ? `${user.completion_percentage}% (incomplete)`
                    : `${user.completion_percentage}% complete`
                  : user.missing_fields?.length === 0
                    ? "Profile Complete"
                    : "Profile Incomplete"}
              </Badge>

              {user.referred_by && (
                <Badge variant="outline">
                  Referred: {user.referred_by}
                </Badge>
              )}

              {/* Display missing fields if user is not in skipper_info */}
              {user.missing_fields &&
                user.missing_fields.length > 0 && (
                  <div className="mt-2 w-full">
                    <p className="text-xs text-muted-foreground mb-1">
                      Missing fields:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {user.missing_fields.map((field: string, index: number) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className="text-xs bg-amber-50"
                        >
                          {field}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </div>
        ))}
      </div>
      {usersToRender.length === 0 && (
        <p className="text-center text-muted-foreground py-8">
          No users found
        </p>
      )}
    </div>
  );

  const registeredLastMonth = users.filter(
    (u) =>
      new Date(u.created_at).getTime() - new Date().getTime() <
      30 * 24 * 60 * 60 * 1000
  ).length;

  const lastMonthIncrease =
    ((users.length - (users.length - registeredLastMonth)) / users.length) *
    100;

  return (
    <DashboardLayout>
      <div className="container mx-auto py-10">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">
              Manage platform users, content, and system settings
            </p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        <Tabs
          defaultValue="overview"
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList>
            <TabsTrigger value="overview">
              <BarChart className="mr-2 h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="charters">
              <Users className="mr-2 h-4 w-4" />
              Charters
            </TabsTrigger>
            <TabsTrigger value="skippers">
              <Users className="mr-2 h-4 w-4" />
              Crew
            </TabsTrigger>
            <TabsTrigger value="messages">
              <MessageSquare className="mr-2 h-4 w-4" />
              Messages
            </TabsTrigger>
            <TabsTrigger value="referrals">
              <Gift className="mr-2 h-4 w-4" />
              Referrals
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Total Users</CardTitle>
                  <CardDescription>Platform user count</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{users.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {lastMonthIncrease}% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Active Bookings</CardTitle>
                  <CardDescription>Current bookings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold"></div>
                  <p className="text-xs text-muted-foreground">
                    +8% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Revenue</CardTitle>
                  <CardDescription>Monthly platform revenue</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">$</div>
                  <p className="text-xs text-muted-foreground">
                    +15% from last month
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>All systems operational</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span>API Service</span>
                    <span className="flex items-center text-green-500">
                      <Shield className="mr-1 h-4 w-4" />
                      Operational
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Database</span>
                    <span className="flex items-center text-green-500">
                      <Shield className="mr-1 h-4 w-4" />
                      Operational
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Authentication</span>
                    <span className="flex items-center text-green-500">
                      <Shield className="mr-1 h-4 w-4" />
                      Operational
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== CHARTERS TAB ==================== */}
          <TabsContent value="charters">
            <Card>
              <CardHeader>
                <CardTitle>Charter Management</CardTitle>
                <CardDescription>Manage all charter users</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingUsers ? (
                  <div className="flex justify-center items-center py-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {users.filter(u => u.role === "charter").map((user) => (
                        <div
                          key={user.id}
                          className="p-4 border rounded-lg space-y-2 cursor-pointer hover:bg-gray-50 transition-colors"
                          onClick={() => {
                            setSelectedUser(user);
                            setIsUserDetailOpen(true);
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                {user.profilePhotoUrl ? (
                                  <AvatarImage
                                    src={user.profilePhotoUrl}
                                    alt={user.name || user.email}
                                  />
                                ) : user.avatar ? (
                                  <AvatarImage
                                    src={user.avatar}
                                    alt={user.name || user.email}
                                  />
                                ) : (
                                  <AvatarFallback>
                                    {getInitials(user.name || user.email)}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              <span className="font-medium">
                                {user.name || user.email}
                              </span>
                              {user.isPro && (
                                <span
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
                                  style={{ background: "#FFF3CC", border: "1px solid #E8C84A", color: "#A07A10" }}
                                >
                                  <Star className="h-3 w-3" style={{ fill: "#C9A84C", color: "#C9A84C" }} />
                                  Pro
                                </span>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSearchParams({
                                  tab: "messages",
                                  to: user.id,
                                });
                                setActiveTab("messages");
                              }}
                            >
                              <MessageSquare className="h-4 w-4 mr-1" />
                              Message
                            </Button>
                          </div>
                          {/* Role badges in a 2-col grid */}
                          <div className="grid grid-cols-2 gap-1 mt-1">
                            {(user.skipper_info?.roles?.length
                              ? user.skipper_info.roles
                              : [user.role]
                            ).map((role: string) => (
                              <Badge
                                key={role}
                                variant="secondary"
                                className="text-xs justify-center"
                              >
                                {role}
                              </Badge>
                            ))}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {user.email}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Joined:{" "}
                            {format(new Date(user.created_at), "MMM d, yyyy")}
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge
                              variant={
                                typeof user.completion_percentage === "number"
                                  ? user.completion_percentage === 100 &&
                                    (!user.missing_fields || user.missing_fields.length === 0)
                                    ? "success"
                                    : "secondary"
                                  : user.missing_fields?.length === 0
                                    ? "success"
                                    : "secondary"
                              }
                            >
                              {typeof user.completion_percentage === "number"
                                ? user.missing_fields && user.missing_fields.length > 0
                                  ? `${user.completion_percentage}% (incomplete)`
                                  : `${user.completion_percentage}% complete`
                                : user.missing_fields?.length === 0
                                  ? "Profile Complete"
                                  : "Profile Incomplete"}
                            </Badge>

                            {user.referred_by && (
                              <Badge variant="outline">
                                Referred: {user.referred_by}
                              </Badge>
                            )}

                            {user.missing_fields &&
                              user.missing_fields.length > 0 && (
                                <div className="mt-2 w-full">
                                  <p className="text-xs text-muted-foreground mb-1">
                                    Missing fields:
                                  </p>
                                  <div className="flex flex-wrap gap-1">
                                    {user.missing_fields.map((field: string, index: number) => (
                                      <Badge
                                        key={index}
                                        variant="outline"
                                        className="text-xs bg-amber-50"
                                      >
                                        {field}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                    {users.filter(u => u.role === "charter").length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No charters found
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================== SKIPPERS TAB ==================== */}
          <TabsContent value="skippers">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle>Crew Management</CardTitle>
                    <CardDescription>Manage all crew users</CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-[200px] justify-between">
                        <span>
                          {skipperFilters.size === 0
                            ? "All Crew"
                            : `${skipperFilters.size} filter${skipperFilters.size > 1 ? "s" : ""}`}
                        </span>
                        <ChevronDown className="h-4 w-4 opacity-50" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[200px]">
                      <DropdownMenuLabel>Roles</DropdownMenuLabel>
                      {[
                        { key: "skipper", label: "Skipper" },
                        { key: "hostess", label: "Hostess" },
                        { key: "chef", label: "Chef" },
                        { key: "deckhand", label: "Deckhand" },
                      ].map((opt) => (
                        <DropdownMenuCheckboxItem
                          key={opt.key}
                          checked={skipperFilters.has(opt.key)}
                          onCheckedChange={(checked) => {
                            setSkipperFilters((prev) => {
                              const next = new Set(prev);
                              if (checked) next.add(opt.key);
                              else next.delete(opt.key);
                              return next;
                            });
                          }}
                          onSelect={(e) => e.preventDefault()}
                        >
                          {opt.label}
                        </DropdownMenuCheckboxItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel>Membership</DropdownMenuLabel>
                      <DropdownMenuCheckboxItem
                        checked={skipperFilters.has("pro")}
                        onCheckedChange={(checked) => {
                          setSkipperFilters((prev) => {
                            const next = new Set(prev);
                            if (checked) next.add("pro");
                            else next.delete("pro");
                            return next;
                          });
                        }}
                        onSelect={(e) => e.preventDefault()}
                      >
                        Pro Only
                      </DropdownMenuCheckboxItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingUsers ? (
                  <div className="flex justify-center items-center py-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {users
                        .filter((u) => {
                          if (u.role !== "skipper") return false;
                          if (skipperFilters.has("pro") && !u.isPro) return false;
                          const roleKeys = ["skipper", "hostess", "chef", "deckhand"].filter((r) =>
                            skipperFilters.has(r)
                          );
                          if (roleKeys.length === 0) return true;
                          const roles: string[] = u.skipper_info?.roles ?? [];
                          return roleKeys.some((r) =>
                            r === "skipper"
                              ? roles.length === 0 || roles.includes("skipper")
                              : roles.includes(r)
                          );
                        })
                        .map((user) => (
                        <div
                          key={user.id}
                          className="p-4 border rounded-lg space-y-2 cursor-pointer hover:bg-gray-50 transition-colors"
                          onClick={() => {
                            setSelectedUser(user);
                            setIsUserDetailOpen(true);
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                {user.profilePhotoUrl ? (
                                  <AvatarImage
                                    src={user.profilePhotoUrl}
                                    alt={user.name || user.email}
                                  />
                                ) : user.avatar ? (
                                  <AvatarImage
                                    src={user.avatar}
                                    alt={user.name || user.email}
                                  />
                                ) : (
                                  <AvatarFallback>
                                    {getInitials(user.name || user.email)}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              <span className="font-medium">
                                {user.name || user.email}
                              </span>
                              {user.isPro && (
                                <span
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
                                  style={{ background: "#FFF3CC", border: "1px solid #E8C84A", color: "#A07A10" }}
                                >
                                  <Star className="h-3 w-3" style={{ fill: "#C9A84C", color: "#C9A84C" }} />
                                  Pro
                                </span>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSearchParams({
                                  tab: "messages",
                                  to: user.id,
                                });
                                setActiveTab("messages");
                              }}
                            >
                              <MessageSquare className="h-4 w-4 mr-1" />
                              Message
                            </Button>
                          </div>
                          {/* Role badges in a 2-col grid */}
                          <div className="grid grid-cols-2 gap-1 mt-1">
                            {(user.skipper_info?.roles?.length
                              ? user.skipper_info.roles
                              : [user.role]
                            ).map((role: string) => (
                              <Badge
                                key={role}
                                variant="secondary"
                                className="text-xs justify-center"
                              >
                                {role}
                              </Badge>
                            ))}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {user.email}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Joined:{" "}
                            {format(new Date(user.created_at), "MMM d, yyyy")}
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge
                              variant={
                                typeof user.completion_percentage === "number"
                                  ? user.completion_percentage === 100 &&
                                    (!user.missing_fields || user.missing_fields.length === 0)
                                    ? "success"
                                    : "secondary"
                                  : user.missing_fields?.length === 0
                                    ? "success"
                                    : "secondary"
                              }
                            >
                              {typeof user.completion_percentage === "number"
                                ? user.missing_fields && user.missing_fields.length > 0
                                  ? `${user.completion_percentage}% (incomplete)`
                                  : `${user.completion_percentage}% complete`
                                : user.missing_fields?.length === 0
                                  ? "Profile Complete"
                                  : "Profile Incomplete"}
                            </Badge>

                            {user.referred_by && (
                              <Badge variant="outline">
                                Referred: {user.referred_by}
                              </Badge>
                            )}

                            {user.missing_fields &&
                              user.missing_fields.length > 0 && (
                                <div className="mt-2 w-full">
                                  <p className="text-xs text-muted-foreground mb-1">
                                    Missing fields:
                                  </p>
                                  <div className="flex flex-wrap gap-1">
                                    {user.missing_fields.map((field: string, index: number) => (
                                      <Badge
                                        key={index}
                                        variant="outline"
                                        className="text-xs bg-amber-50"
                                      >
                                        {field}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                    {users.filter((u) => {
                      if (u.role !== "skipper") return false;
                      if (skipperFilters.has("pro") && !u.isPro) return false;
                      const roleKeys = ["skipper", "hostess", "chef", "deckhand"].filter((r) =>
                        skipperFilters.has(r)
                      );
                      if (roleKeys.length === 0) return true;
                      const roles: string[] = u.skipper_info?.roles ?? [];
                      return roleKeys.some((r) =>
                        r === "skipper"
                          ? roles.length === 0 || roles.includes("skipper")
                          : roles.includes(r)
                      );
                    }).length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No crew found
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages">
            <div className="space-y-6">
              <Card>
                <CardHeader>

                  <CardTitle className="font-bold">Messaging System</CardTitle>
                  <CardDescription>
                    Send messages to all users or individual crew members
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AdminMessageSystem
                    initialRecipientId={searchParams.get("to")}
                  />
                </CardContent>
              </Card>

              <AdminMessagesInbox />

              <AdminBroadcastHistory />
            </div>
          </TabsContent>

          <TabsContent value="referrals" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Referral Codes</h2>
                <p className="text-muted-foreground">
                  Manage promotional referral codes for platform growth
                </p>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Generate Code
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Generate Referral Code</DialogTitle>
                    <DialogDescription>
                      Create a new referral code for a promoter
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">
                        Promoter Name
                      </label>
                      <Input
                        value={promoterName}
                        onChange={(e) => setPromoterName(e.target.value)}
                        placeholder="Enter promoter name"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleGenerateCode}
                      disabled={isGeneratingCode}
                    >
                      {isGeneratingCode ? "Generating..." : "Generate Code"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Active Referral Codes</CardTitle>
                <CardDescription>
                  Manage and track referral codes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {referralCodes?.map((code) => (
                    <div
                      key={code.code}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{code.code}</span>
                          <Badge
                            variant={code.active ? "default" : "secondary"}
                          >
                            {code.active ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Created by {code.promoter_name} on{" "}
                          {format(new Date(code.created_at), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(code.code)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Switch
                          checked={code.active}
                          onCheckedChange={() =>
                            handleToggleReferralCodeStatus(code.code)
                          }
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => confirmDelete(code.code)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Referred Users</CardTitle>
                <CardDescription>
                  Users who signed up using referral codes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {referredUsers.map((referral) => (
                    <div
                      key={referral.user.id}
                      className="flex justify-between items-center p-4 border rounded-lg"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">{referral.user.name}</p>
                        <p className="font-medium">{referral.user.email}</p>
                        <p className="text-sm text-muted-foreground">
                          Referred by: {referral.promoter_name}
                        </p>
                      </div>
                      <Badge>
                        {referral.user.created_at
                          ? format(
                            new Date(referral.user.created_at),
                            "MMM d, yyyy"
                          )
                          : "No date"}
                      </Badge>
                    </div>
                  ))}
                  {referredUsers.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No referred users found
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>System Settings</CardTitle>
                <CardDescription>Configure platform settings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Backfill Profile Photo Paths</p>
                      <p className="text-sm text-muted-foreground">
                        Scans storage and writes missing profile photo paths into skipper_info for existing skippers.
                      </p>
                    </div>
                    <Button
                      disabled={isBackfilling}
                      onClick={async () => {
                        setIsBackfilling(true);
                        try {
                          const count = await backfillProfilePhotoPaths();
                          toast.success(`Updated ${count} skipper profile photo path${count !== 1 ? "s" : ""}`);
                        } catch {
                          toast.error("Backfill failed");
                        } finally {
                          setIsBackfilling(false);
                        }
                      }}
                    >
                      {isBackfilling ? "Running..." : "Run Backfill"}
                    </Button>
                  </div>
                  <div className="flex items-center justify-between py-3 border-t">
                    <div>
                      <p className="font-medium">Compress Existing Profile Photos</p>
                      <p className="text-sm text-muted-foreground">
                        Downloads, resizes to 800px, and re-uploads all profile photos larger than 300 KB.{compressProgress && <span className="ml-2 text-ocean-600">{compressProgress}</span>}
                      </p>
                    </div>
                    <Button
                      disabled={isCompressing}
                      onClick={async () => {
                        setIsCompressing(true);
                        setCompressProgress(null);
                        try {
                          const result = await backfillCompressProfilePhotos(
                            300 * 1024,
                            (done, total) => setCompressProgress(`${done}/${total}`)
                          );
                          setCompressProgress(null);
                          toast.success(`Compressed ${result.compressed}, skipped ${result.skipped}, failed ${result.failed}`);
                        } catch {
                          toast.error("Compression backfill failed");
                        } finally {
                          setIsCompressing(false);
                        }
                      }}
                    >
                      {isCompressing ? "Compressing..." : "Compress Photos"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Referral Code</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this referral code? This action
                cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setCodeToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteCode}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>


        {/* User Detail Dialog */}
        <UserDetailDialog
          user={selectedUser}
          open={isUserDetailOpen}
          onOpenChange={setIsUserDetailOpen}
        />
      </div>
    </DashboardLayout>
  );
};
export default AdminDashboard;