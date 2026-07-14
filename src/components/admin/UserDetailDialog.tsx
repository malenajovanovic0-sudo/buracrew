import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import React, { useCallback, useEffect, useState } from "react";
// Extended user type to match what's returned from the API
import BookingsList from "@/components/dashboard/BookingsList";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import {
  getAdminSubscription,
  grantProManually,
  revokeProManually,
  type AdminSubscriptionRow
} from "@/integrations/supabase/util/admin";
import { getCharterInfoById } from "@/integrations/supabase/util/charter";
import {
  getProfilePhotoUrl,
  getUploadedFiles,
} from "@/integrations/supabase/util/skipper";
import { UserPreferences } from "@/types";
import { getMissingProfileFields } from "@/utils/getMissingProfileFields";
import { ArrowLeft, CalendarDays, ExternalLink, Loader2, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import AdminUserMessages from "./AdminUserMessages";
type SkipperInfo = Tables<{ schema: "public" }, "skipper_info">;

// Extended User type to include all fields from the signup form
type User = SkipperInfo & {
  email?: string;
  created_at?: string | Date;
  name?: string;
  avatar?: string;
  role?: "skipper" | "charter" | "admin";
  location?: string;
  birth_city?: string;
  birth_country?: string;
  street?: string;
  whatsapp_number?: string;
  passport_id_number?: string;
  vessel_experience?: string[];
  teaching_experience?: boolean;
  other_relevant_certificates?: string[];
  available_dates?: Date[];
  has_insurance?: boolean;
  insurance_expiry?: string | Date;
  bio?: string;
  preferences?: UserPreferences;
  missing_fields?: string[];
  educational_certifications?: string | null;
  profile_complete?: boolean;
  // Additional fields for residence information
  current_city?: string;
  current_country?: string;
  country_of_residence?: string;
  // Insurance file
  insurance_file?: string;
  // References
  references?: string;
  // License type
  skipper_license?: string;
  // Skipper ID (using id_num from database)
  id_num?: string;
  company_name?: string | null;
  tax_id?: string | null;
  vat_percentage?: string | null;
  iban?: string | null;
  swift?: string | null;
  bank_name?: string | null;
};

interface UserDetailDialogProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface UserDocument {
  id: string;
  name: string;
  url: string;
  type: string;
  uploaded_at: Date;
}

interface StorageFile {
  name: string;
  displayName: string;
  url: string;
  size: number;
  created_at: string;
}
// helper for building available date ranges when there are gaps in between dates
function buildDateRanges(dates: (string | Date)[] = []): string[] {
  if (!dates || dates.length === 0) return [];

  const normalized = dates
    .map((d) => {
      const dt = d instanceof Date ? d : new Date(d);
      return new Date(
        Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate())
      );
    })
    .filter((d) => !isNaN(d.getTime()))
    .sort((a, b) => a.getTime() - b.getTime());

  if (normalized.length === 0) return [];

  const DAY = 24 * 60 * 60 * 1000;
  const ranges: { start: Date; end: Date }[] = [];

  let start = normalized[0];
  let end = normalized[0];

  for (let i = 1; i < normalized.length; i++) {
    const current = normalized[i];

    // if there's a gap of more than 1 day, close the range
    if (current.getTime() > end.getTime() + DAY) {
      ranges.push({ start, end });
      start = current;
      end = current;
    } else {
      end = current;
    }
  }

  ranges.push({ start, end });

  return ranges.map(({ start, end }) => {
    const s = start.toLocaleDateString("en-GB");
    const e = end.toLocaleDateString("en-GB");
    return s === e ? s : `${s} - ${e}`;
  });
}

// Sections off each part of the profile
const SectionCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <Card>
    <CardHeader className="pb-3">
      <CardTitle className="text-xl font-semibold">{title}</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="grid grid-cols-2 gap-4">{children}</div>
    </CardContent>
  </Card>
);

const Field = ({
  label,
  value,
  children,
  colSpan = 1,
  placeholder = "",
  missingLabel = false,
}: {
  label: string;
  value?: React.ReactNode;
  children?: React.ReactNode;
  colSpan?: 1 | 2;
  placeholder?: string;
  missingLabel?: boolean;
}) => {
  const empty =
    value === undefined ||
    value === null ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === "string" && value.trim() === "");

  const showMissing = !!missingLabel && empty;
  return (
    <div className={colSpan === 2 ? "col-span-2" : ""}>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <div className="mt-0.5 min-h-[1.25rem]">
        {children != null ? (
          children
        ) : empty ? (
          <p>{placeholder}</p>
        ) : (
          <p className="break-words">{value}</p>
        )}
      </div>
      {showMissing && (
        <span className="inline-block mt-1 bg-red-100 text-red-700 px-2 py-0.5 rounded text-xs font-medium border border-red-200">
          {label}
        </span>
      )}
    </div>
  );
};

const Pills = ({ items }: { items: string[] }) => (
  <div className="flex flex-wrap gap-1 mt-1">
    {items.map((it) => (
      <Badge key={it} variant="outline">
        {it}
      </Badge>
    ))}
  </div>
);


const UserDetailDialog = ({
  user,
  open,
  onOpenChange,
}: UserDetailDialogProps) => {
  const [activeTab, setActiveTab] = useState("profile");
  const [activityView, setActivityView] = useState<"menu" | "bookings" | "messages">("menu");
  const [childDialogOpen, setChildDialogOpen] = useState(false);
  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<StorageFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);
  const [documentUrls, setDocumentUrls] = useState<Record<string, string>>({});
  const [skipperData, setSkipperData] = useState<SkipperInfo | null>(null);
  const [isSkipperLoading, setisSkipperLoading] = useState(false);
  const [charterData, setCharterData] = useState<Record<string, any> | null>(null);
  const [subscription, setSubscription] = useState<AdminSubscriptionRow | null>(null);
  const [proDialogMode, setProDialogModeRaw] = useState<"grant" | "revoke" | null>(null);
  const [proActionLoading, setProActionLoading] = useState(false);

  const setProDialogMode = useCallback((mode: "grant" | "revoke" | null) => {
    setProDialogModeRaw(mode);
    setChildDialogOpen(mode !== null);
  }, []);
  // Extend user object with skipper_info/charter_info for missing fields check
  const extendedForCheck = React.useMemo(
    () => (user ? { ...(user as any), ...(charterData ?? {}), skipper_info: skipperData ?? {} } : null),
    [user, skipperData, charterData]
  );

  // get missing required & optional fields for admins to see
  const { required: missingRequired, optional: missingOptional } =
    React.useMemo(
      () =>
        extendedForCheck
          ? getMissingProfileFields(extendedForCheck as any, documentUrls)
          : { required: [] as string[], optional: [] as string[] },
      [extendedForCheck, documentUrls]
    );

  console.log("Missing required fields:", missingRequired);
  console.log("Missing optional fields:", missingOptional);

  const isMissing = useCallback(
    (label: string) => missingRequired.includes(label),
    [missingRequired]
  );

  // Memoize the loadDocuments function to prevent unnecessary re-creations
  const loadDocuments = useCallback(async () => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      console.log("Loading documents for user:", user.id);

      /*/ Fetch documents from database
      try {
        const docs = await fetchUserDocuments(user.id);
        setDocuments(docs);
        console.log("Fetched documents from database:", docs);
      } catch (error) {
        console.error("Error fetching user documents from database:", error);
      }*/

      // Fetch profile photo URL
      let profilePhotoUrl: string | null = null;
      try {
        profilePhotoUrl = await getProfilePhotoUrl(user.id);
        setProfilePhotoUrl(profilePhotoUrl);
        console.log("Profile photo URL:", profilePhotoUrl ? "Found" : "Not found");
      } catch (error) {
        console.error("Error fetching profile photo URL:", error);
      }

      // Fetch all uploaded files from storage
      try {
        const files = await getUploadedFiles(user.id);
        console.log("Files from storage:", files?.length || 0);
        if (files && files.length > 0) {
          // Filter out profile photo files
          const filteredFiles = files.filter(
            (file) => !file.name.startsWith("profile_photo.")
          );

          // Create a map to track which standard document types we've found
          const standardDocTypes = new Map([
            ["proof_of_id.", { found: false, key: "identification_proof" }],
            ["proof_of_id_back.", { found: false, key: "identification_proof_back" }], // 🔹 NEW
            ["license.", { found: false, key: "skipper_license" }],
            ["logbook.", { found: false, key: "logbook_file" }],
            ["testimonial.", { found: false, key: "testimonial_file" }],
            ["insurance.", { found: false, key: "insurance_file" }],
          ]);

          // Store document URLs separately instead of modifying the user object
          // Seed with profile photo so it isn't lost when we setDocumentUrls below
          const newDocumentUrls: Record<string, string> = profilePhotoUrl
            ? { profile_photo: profilePhotoUrl }
            : {};

          // Process files and collect standard document URLs
          for (const file of filteredFiles) {
            // Check if this is a standard document type
            for (const [prefix, docInfo] of standardDocTypes.entries()) {
              if (file.name.startsWith(prefix) && !docInfo.found) {
                // Generate signed URL for this file
                try {
                  console.log(
                    `Creating signed URL for ${user.id}/${file.name} in user-info bucket`
                  );
                  const { data, error } = await supabase.storage
                    .from("user-info")
                    .createSignedUrl(`${user.id}/${file.name}`, 3600);

                  if (error) {
                    console.error(
                      `Error creating signed URL for ${file.name}:`,
                      error
                    );
                  } else if (data?.signedUrl) {
                    console.log(
                      `Successfully created signed URL for ${file.name}`
                    );
                    // Store the URL in our document URLs state
                    newDocumentUrls[docInfo.key] = data.signedUrl;
                    docInfo.found = true;
                  }
                } catch (error) {
                  console.error(
                    `Unexpected error creating signed URL for ${file.name}:`,
                    error
                  );
                }
                break;
              }
            }
          }

          console.log("x:", standardDocTypes);

          // Update document URLs state
          setDocumentUrls(newDocumentUrls);

          // Now process remaining files for the "All Uploaded Files" section
          // Exclude files that are already shown in the standard document types
          const remainingFiles = filteredFiles.filter((file) => {
            return !Array.from(standardDocTypes.keys()).some(
              (prefix) =>
                file.name.startsWith(prefix) &&
                standardDocTypes.get(prefix)?.found
            );
          });

          const filesWithUrls = await Promise.all(
            remainingFiles.map(async (file) => {
              let signedUrl = "";
              try {
                console.log(
                  `Creating signed URL for remaining file ${user.id}/${file.name} in user-info bucket`
                );
                const { data, error } = await supabase.storage
                  .from("user-info")
                  .createSignedUrl(`${user.id}/${file.name}`, 3600);

                if (error) {
                  console.error(
                    `Error creating signed URL for ${file.name}:`,
                    error
                  );
                } else if (data?.signedUrl) {
                  signedUrl = data.signedUrl;
                }
              } catch (urlError) {
                console.error(
                  `Exception creating signed URL for ${file.name}:`,
                  urlError
                );
              }

              // Get display name based on file name
              let displayName = file.name;
              if (file.name.startsWith("license.")) {
                displayName = "Skipper License";
              } else if (file.name.startsWith("proof_of_id.")) {
                displayName = "Identification Proof";
              } else if (file.name.startsWith("logbook.")) {
                displayName = "Logbook";
              } else if (file.name.startsWith("testimonial_file.")) {
                displayName = "Testimonials";
              }

              return {
                name: file.name,
                displayName,
                url: signedUrl,
                size: file.metadata?.size || 0,
                created_at: file.created_at || "",
              };
            })
          );
          console.log("docs", filesWithUrls);
          setUploadedFiles(filesWithUrls);
        }
      } catch (storageError) {
        console.error("Error fetching files from storage:", storageError);
      }
    } catch (error) {
      console.error("Error in loadDocuments:", error);
      if (error instanceof Error) {
        console.error("Error details:", {
          message: error.message,
          stack: error.stack,
        });
      }
    } finally {
      setIsLoading(false);
    }

    // Additional error handling for storage bucket issues
    try {
      // Test if we can list the storage bucket
      const { data, error } = await supabase.storage.from("user-info").list("");
      if (error) {
        console.error("Error accessing user-info bucket root:", error);
      } else {
        console.log(
          "Successfully accessed user-info bucket root, found items:",
          data.length
        );
      }
    } catch (storageError) {
      console.error("Error testing storage access:", storageError);
    }
  }, [user?.id]); // Only depend on user.id to prevent unnecessary re-renders

  const fetchSkipperInfo = useCallback(async () => {
    if (!user?.id) return;
    setisSkipperLoading(true);
    try {
      const { data, error } = await supabase
        .from("skipper_info")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Error fetching skipper_info:", error);
      } else {
        setSkipperData(data as SkipperInfo);
      }
    } catch (error) {
      console.log("Unexpected error fetching skipper_info:", error);
    } finally {
      setisSkipperLoading(false);
    }
  }, [user?.id]);

  const fetchCharterInfo = useCallback(async () => {
    if (!user?.id) return;
    const data = await getCharterInfoById(user.id);
    if (data) setCharterData(data);
  }, [user?.id]);

  const refreshSubscription = useCallback(async () => {
    if (!user?.id) return;
    const sub = await getAdminSubscription(user.id);
    setSubscription(sub);
  }, [user?.id]);

  const handleGrant = async (months: 1 | 3) => {
    if (!user?.id) return;
    setProActionLoading(true);
    try {
      await grantProManually(user.id, months);
      toast.success(`Granted ${months}-month Pro access`);
      setProDialogMode(null);
      await refreshSubscription();
    } catch (err) {
      toast.error((err as Error).message || "Failed to grant Pro");
    } finally {
      setProActionLoading(false);
    }
  };

  const handleRevoke = async (mode: "now" | "end_of_plan") => {
    if (!user?.id) return;
    setProActionLoading(true);
    try {
      await revokeProManually(user.id, mode);
      toast.success(
        mode === "now"
          ? "Pro access revoked"
          : "Pro access will end at the current period"
      );
      setProDialogMode(null);
      await refreshSubscription();
    } catch (err) {
      toast.error((err as Error).message || "Failed to revoke Pro");
    } finally {
      setProActionLoading(false);
    }
  };

  // Reset document states and load new documents when a new user is selected
  useEffect(() => {
    if (open && user?.id) {
      // Reset all document-related states when opening for a new user
      setDocuments([]);
      setUploadedFiles([]);
      setProfilePhotoUrl(null);
      setDocumentUrls({});
      setCharterData(null);
      setActivityView("menu"); // Reset the activity view to menu
      fetchSkipperInfo();
      if (user.role === "charter") fetchCharterInfo();
      refreshSubscription();

      // Then load the new user's documents
      loadDocuments();
    }
  }, [open, user?.id, loadDocuments, refreshSubscription]);

  if (!user) return null;

  const preferences: UserPreferences | undefined =
    (skipperData as any)?.preferences ?? user.preferences;
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  console.log("xax", documentUrls);

  const documentTypes = user.role === "charter" ? [
    { key: "profile_photo", label: "Company Logo" }
  ] : [
    { key: "identification_proof", label: "Identification Proof" },
    { key: "identification_proof_back", label: "Back of Identification Proof" },
    { key: "skipper_license", label: "Skipper License" },
    { key: "logbook_file", label: "Logbook" },
    { key: "insurance_file", label: "Insurance" },
    { key: "testimonial_file", label: "Testimonials" },
  ];
  const uploadedDocCount = documentTypes.reduce((count, docType) => {
    const userDocUrl = user[docType.key as keyof User] as string | undefined;
    const storageDocUrl = documentUrls[docType.key];

    const docUrl = storageDocUrl || userDocUrl;

    if (typeof docUrl === "string" && docUrl.trim() !== "") {
      return count + 1;
    }

    return count;
  }, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`max-w-4xl max-h-[80vh] overflow-y-auto ${childDialogOpen ? "hidden" : ""}`}
        overlayClassName={childDialogOpen ? "hidden" : undefined}
      >
        <DialogHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-2xl flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  {profilePhotoUrl ? (
                    <AvatarImage
                      src={profilePhotoUrl}
                      alt={user.name || user.email}
                    />
                  ) : user.avatar ? (
                    <AvatarImage src={user.avatar} alt={user.name || user.email} />
                  ) : (
                    <AvatarFallback>
                      {getInitials(user.name || user.email)}
                    </AvatarFallback>
                  )}
                </Avatar>
                {user.name || user.email}
              </DialogTitle>
              <DialogDescription>User details and documents</DialogDescription>
            </div>
            {user.role === "skipper" && (
              <ProAccessControl
                subscription={subscription}
                onGrantClick={() => setProDialogMode("grant")}
                onRevokeClick={() => setProDialogMode("revoke")}
              />
            )}
          </div>
        </DialogHeader>

        <ProGrantDialog
          open={proDialogMode === "grant"}
          loading={proActionLoading}
          onClose={() => setProDialogMode(null)}
          onSelect={handleGrant}
        />
        <ProRevokeDialog
          open={proDialogMode === "revoke"}
          loading={proActionLoading}
          subscription={subscription}
          onClose={() => setProDialogMode(null)}
          onSelect={handleRevoke}
        />

        <Tabs
          defaultValue="profile"
          value={activeTab}
          onValueChange={setActiveTab}
          className="mt-4"
        >
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="documents">
              Documents
              {uploadedDocCount > 0 && ` (${uploadedDocCount}/${documentTypes.length})`}
            </TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {/* Missing fields section for admins */}
                {user && (
                  <div className="mb-4 space-y-2">
                    {/* required fields */}
                    <div>
                      <p className="text-sm font-medium text-red-700 mb-1">
                        Missing Profile Fields
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {missingRequired.length === 0 ? (
                          <span className="text-green-600 font-semibold">
                            All required fields completed
                          </span>
                        ) : (
                          missingRequired.map((field) => (
                            <span
                              key={field}
                              className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium border border-red-200"
                            >
                              {field}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* optional fields */}
                    {missingOptional.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-amber-700 mb-1">
                          Missing Optional Fields
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {missingOptional.map((field) => (
                            <span
                              key={field}
                              className="bg-amber-50 text-amber-700 px-2 py-1 rounded text-xs font-medium border border-amber-200"
                            >
                              {field}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Email
                    </p>
                    <p>{user.email}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Role
                    </p>
                    <Badge
                      variant={user.role === "admin" ? "default" : "secondary"}
                    >
                      {user.role}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Joined
                    </p>
                    <p>
                      {user.created_at
                        ? user.created_at instanceof Date
                          ? format(user.created_at, "MMM d, yyyy")
                          : format(new Date(user.created_at), "MMM d, yyyy")
                        : "Unknown"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Status
                    </p>
                  </div>
                  {user.phone_number && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        Phone
                      </p>
                      <p>{user.phone_number}</p>
                    </div>
                  )}
                  {user.location && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        Location
                      </p>
                      <p>{user.location}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {user.role === "skipper" && (
              <div className="space-y-4">
                <h3 className="text-2xl font-semibold">Skipper Details</h3>

                {/* BASIC INFORMATION */}
                <SectionCard title="Basic Information">
                  <Field
                    label="Skipper ID"
                    value={skipperData?.BURA_ID ?? ""}
                  />
                  <Field
                    label="Place of Birth"
                    value={[
                      skipperData?.city_of_birth ?? user.birth_city,
                      skipperData?.country_of_birth ?? user.birth_country,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                    missingLabel={
                      isMissing("City of Birth") ||
                      isMissing("Country of Birth")
                    }
                  />
                  <Field
                    label="Passport/ID Number"
                    value={
                      skipperData?.passport_id_number ??
                      user.passport_id_number ??
                      ""
                    }
                    colSpan={2}
                    missingLabel={isMissing("Passport/ID Number")}
                  />
                </SectionCard>

                {/* CONTACT */}
                <SectionCard title="Contact">
                  <Field
                    label="Country of Residence"
                    value={
                      skipperData?.country_of_residence ??
                      user.country_of_residence ??
                      user.current_country ??
                      ""
                    }
                    missingLabel={isMissing("Country of Residence")}
                  />
                  <Field
                    label="City"
                    value={skipperData?.city ?? user.current_city ?? ""}
                    missingLabel={isMissing("City of Residence")}
                  />
                  <Field
                    label="Street Address"
                    value={skipperData?.street_address ?? user.street ?? ""}
                    missingLabel={isMissing("Street Address")}
                  />
                  <Field
                    label="Phone Number"
                    value={skipperData?.phone_number ?? user.phone_number ?? ""}
                    missingLabel={isMissing("Phone Number")}
                  />
                  <Field
                    label="WhatsApp Number"
                    value={
                      skipperData?.whatsapp_number ?? user.whatsapp_number ?? ""
                    }
                    missingLabel={isMissing("WhatsApp Number")}
                  />
                </SectionCard>

                {/* PERSONAL */}
                <SectionCard title="Personal">
                  {/* Row 1: Languages (left) + Other Educational Certifications (right) */}
                  <Field
                    label="Languages"
                    missingLabel={isMissing("Languages")}
                  >
                    {(() => {
                      const v =
                        skipperData?.spoken_languages ?? user.spoken_languages;
                      const arr = Array.isArray(v) ? v : v ? [v as any] : [];
                      return arr.length ? (
                        <Pills items={arr as string[]} />
                      ) : undefined;
                    })()}
                  </Field>

                  <Field
                    label="Other Educational Certifications"
                    value={
                      skipperData?.educational_certifications ??
                      user.educational_certifications ??
                      ""
                    }
                  // optional field, so no missingLabel
                  />

                  {/* Row 2: Education full width */}
                  <Field
                    label="Education"
                    value={
                      skipperData?.education_level ?? user.education_level ?? ""
                    }
                    colSpan={2}
                    missingLabel={isMissing("Education Level")}
                  />
                </SectionCard>


                {/* PROFESSIONAL */}
                <SectionCard title="Professional">
                  <Field
                    label="Years of Experience"
                    value={
                      skipperData?.years_experience ??
                      user.years_experience ??
                      ""
                    }
                    missingLabel={isMissing("Years of Experience")}
                  />
                  <Field
                    label="Previous Companies"
                    value={
                      skipperData?.previous_companies ??
                      user.previous_companies ??
                      ""
                    }
                    missingLabel={isMissing("Previous Companies")}
                  />
                  <Field
                    label="Work Locations"
                    missingLabel={isMissing("Work Locations")}
                  >
                    {(() => {
                      const v =
                        skipperData?.work_locations ?? user.work_locations;
                      const arr = Array.isArray(v) ? v : v ? [v as any] : [];
                      return arr.length ? (
                        <Pills items={arr as string[]} />
                      ) : undefined;
                    })()}
                  </Field>
                  <Field
                    label="Roles"
                    missingLabel={isMissing("Roles")}
                  >
                    {(() => {
                      const v = (skipperData as any)?.roles;
                      if (!v) return undefined;

                      let roles: string[] = [];

                      if (Array.isArray(v)) {
                        roles = v.filter(Boolean);
                      } else if (typeof v === "string") {
                        const t = v.trim();
                        if (!t || t === "[]") {
                          roles = [];
                        } else {
                          try {
                            const parsed = JSON.parse(t);
                            roles = Array.isArray(parsed)
                              ? parsed.filter(Boolean)
                              : t
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean);
                          } catch {
                            roles = t
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean);
                          }
                        }
                      }

                      return roles.length ? <Pills items={roles} /> : undefined;
                    })()}
                  </Field>
                </SectionCard>

                {/* LICENSES */}
                <SectionCard title="Licenses">
                  <Field
                    label="License Type"
                    value={
                      skipperData?.skipper_license ?? user.skipper_license ?? ""
                    }
                    missingLabel={isMissing("Skipper License")}
                  />
                  <Field
                    label="Teaching Experience"
                    value={
                      (skipperData?.teaching_experience ??
                        user.teaching_experience)
                        ? "Yes"
                        : (skipperData?.teaching_experience ??
                          user.teaching_experience) === false
                          ? "No"
                          : ""
                    }
                    missingLabel={isMissing("Teaching Experience")}
                  />
                  <Field
                    label="Vessel Experience"
                    missingLabel={isMissing("Vessel Experience")}
                  >
                    {(() => {
                      const v =
                        skipperData?.vessel_experience ??
                        user.vessel_experience;
                      const arr = Array.isArray(v) ? v : v ? [v as any] : [];
                      return arr.length ? (
                        <Pills items={arr as string[]} />
                      ) : undefined;
                    })()}
                  </Field>
                  <Field
                    label="Other Certificates"
                    missingLabel={isMissing("Other Certifications")}
                  >
                    {(() => {
                      const v =
                        skipperData?.other_certifications ??
                        user.other_certifications;
                      const arr = Array.isArray(v) ? v : v ? [v as any] : [];
                      return arr.length ? (
                        <Pills items={arr as string[]} />
                      ) : undefined;
                    })()}
                  </Field>
                  <Field
                    label="Other Licenses"
                    missingLabel={isMissing("Other Licenses")}
                  >
                    {(() => {
                      const v = skipperData?.other_licenses;
                      const arr = Array.isArray(v) ? v : v ? [v as any] : [];
                      return arr.length ? (
                        <Pills items={arr as string[]} />
                      ) : undefined;
                    })()}
                  </Field>
                </SectionCard>

                {/* AVAILABILITY */}
                <SectionCard title="Availability">
                  <Field
                    label="Available Dates"
                    colSpan={2}
                    missingLabel={isMissing("Available Dates")}
                  >
                    {(() => {
                      const raw =
                        skipperData?.available_dates ??
                        (user.available_dates as any);
                      const arr: (string | Date)[] = Array.isArray(raw)
                        ? raw
                        : raw
                          ? [raw]
                          : []
                      const ranges = buildDateRanges(arr);

                      if (!ranges.length) return undefined;
                      if (ranges.length === 1) {
                        return <p>{ranges[0]}</p>;
                      }
                      return <p>{ranges.join(", ")}</p>;
                    })()}
                  </Field>
                </SectionCard>

                {/* ADDITIONAL */}
                <SectionCard title="Additional">
                  <Field label="Insurance">
                    {(() => {
                      // Only count insurance if there's an insurance file in storage
                      const hasInsurance = !!documentUrls.insurance_file;

                      return hasInsurance ? (
                        <Badge variant="success">Has Insurance</Badge>
                      ) : (
                        <Badge variant="outline">No Insurance</Badge>
                      );
                    })()}
                  </Field>
                  <Field
                    label="Insurance Expiry"
                    value={(() => {
                      const v =
                        skipperData?.insurance_expiry ?? user.insurance_expiry;
                      if (!v) return "";
                      const d =
                        typeof v === "string" ? new Date(v) : (v as Date);
                      return isNaN(d.getTime()) ? "" : d.toLocaleDateString();
                    })()}
                    missingLabel={
                      !!documentUrls.insurance_file && // only if insurance file exists in bucket
                      !skipperData?.insurance_expiry // but no expiry date
                    }
                  />
                  <Field
                    label="References"
                    value={skipperData?.references ?? user.references ?? ""}
                    missingLabel={isMissing("References")}
                  />
                  <Field
                    label="Bio"
                    value={skipperData?.professional_bio ?? user.bio ?? ""}
                    missingLabel={isMissing("Bio")}
                  />
                </SectionCard>
              </div>
            )}
            {/* BUSINESS INFORMATION */}
            <SectionCard title="Business Information">
              <Field
                label="Company Name"
                value={skipperData?.company_name ?? user.company_name ?? ""}
              />
              <Field
                label="Tax ID / VAT Number"
                value={skipperData?.tax_id ?? user.tax_id ?? ""}
              />
              <Field
                label="VAT Percentage"
                value={
                  skipperData?.vat_percentage ??
                  user.vat_percentage ??
                  ""
                }
              />
              <Field
                label="Bank Name"
                value={skipperData?.bank_name ?? user.bank_name ?? ""}
              />
              <Field
                label="IBAN"
                value={skipperData?.iban ?? user.iban ?? ""}
              />
              <Field
                label="SWIFT / BIC Code"
                value={skipperData?.swift ?? user.swift ?? ""}
              />
            </SectionCard>
            {preferences && (
              <SectionCard title="Preferences">
                {"is_smoker" in preferences && (
                  <Field label="Smoking">
                    <Badge
                      variant={preferences.is_smoker ? "default" : "outline"}
                    >
                      {preferences.is_smoker ? "Smoker" : "Non-Smoker"}
                    </Badge>
                  </Field>
                )}

                {"allows_kids" in preferences && (
                  <Field label="Children">
                    <Badge
                      variant={preferences.allows_kids ? "default" : "outline"}
                    >
                      {preferences.allows_kids ? "Allows Kids" : "No Kids"}
                    </Badge>
                  </Field>
                )}

                {"allows_pets" in preferences && (
                  <Field label="Pets">
                    <Badge
                      variant={preferences.allows_pets ? "default" : "outline"}
                    >
                      {preferences.allows_pets ? "Allows Pets" : "No Pets"}
                    </Badge>
                  </Field>
                )}

                {"lgbtq_friendly" in preferences && (
                  <Field label="LGBTQ+">
                    <Badge
                      variant={preferences.lgbtq_friendly ? "default" : "outline"}
                    >
                      {preferences.lgbtq_friendly
                        ? "LGBTQ+ Friendly"
                        : "Not LGBTQ+ Friendly"}
                    </Badge>
                  </Field>
                )}
                {"has_visible_tattoos" in preferences && (
                  <Field label="Visible Tattoos">
                    <Badge
                      variant={
                        preferences.has_visible_tattoos ? "default" : "outline"
                      }
                    >
                      {preferences.has_visible_tattoos
                        ? "Has Visible Tattoos"
                        : "No Visible Tattoos"}
                    </Badge>
                  </Field>
                )}

              </SectionCard>
            )}
          </TabsContent>
          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>User Documents</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {documentTypes.map((docType) => {
                      // Check both the user object and our documentUrls state for the URL
                      const userDocUrl = user[docType.key as keyof User] as
                        | string
                        | undefined;
                      const storageDocUrl = documentUrls[docType.key];

                      // Only use URLs that are actually valid
                      let docUrl = null;
                      if (
                        storageDocUrl &&
                        typeof storageDocUrl === "string" &&
                        storageDocUrl.startsWith("http")
                      ) {
                        docUrl = storageDocUrl;
                      } else if (
                        userDocUrl &&
                        typeof userDocUrl === "string" &&
                        userDocUrl.startsWith("http")
                      ) {
                        docUrl = userDocUrl;
                      }

                      return (
                        <div
                          key={docType.key}
                          className="flex justify-between items-center p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{docType.label}</p>
                            <p className="text-sm text-muted-foreground">
                              {docUrl
                                ? "Document uploaded"
                                : "No document uploaded"}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            {docUrl && docUrl.trim() !== "" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(docUrl, "_blank")}
                                className="flex items-center gap-1"
                              >
                                <ExternalLink className="h-4 w-4" />
                                View
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {/* We're no longer showing the Additional Documents section from the database
                      since we're now handling all documents through the storage API */}

                    {uploadedDocCount === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        No documents found for this user
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="flex-1">
                  <CardTitle>Recent Activity</CardTitle>
                </div>
                {activityView !== "menu" && (
                  <Button variant="outline" size="sm" onClick={() => setActivityView("menu")} className="rounded-xl">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {activityView === "menu" ? (
                  <div className="flex flex-col gap-4 max-w-lg mx-auto py-4">
                    <Button variant="outline" className="flex flex-col items-center justify-center p-8 rounded-xl h-auto gap-4 text-center" onClick={() => setActivityView("bookings")}>
                      <CalendarDays className="h-8 w-8 text-ocean-600 shrink-0" />
                      <div>
                        <div className="font-semibold text-base mb-1">View details</div>
                        <div className="text-sm text-muted-foreground font-normal whitespace-pre-wrap">Manage booking requests and history for this user</div>
                      </div>
                    </Button>

                    <Button variant="outline" className="flex flex-col items-center justify-center p-8 rounded-xl h-auto gap-4 text-center" onClick={() => setActivityView("messages")}>
                      <MessageSquare className="h-8 w-8 text-ocean-600 shrink-0" />
                      <div>
                        <div className="font-semibold text-base mb-1">View messages</div>
                        <div className="text-sm text-muted-foreground font-normal whitespace-pre-wrap">Read conversation history between this user and others</div>
                      </div>
                    </Button>
                  </div>
                ) : activityView === "bookings" ? (
                  <div className="mt-2 text-left">
                    <BookingsList adminViewUserId={user?.id} isCharter={user?.role === "charter"} readOnly={true} onChildDialogOpen={setChildDialogOpen} />
                  </div>
                ) : (
                  <div className="mt-2 text-left">
                    <AdminUserMessages userId={user?.id} />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

const isSubscriptionActive = (sub: AdminSubscriptionRow | null): boolean => {
  if (!sub) return false;
  if (!["active", "trialing"].includes(sub.status)) return false;
  if (!sub.current_period_end) return false;
  return new Date(sub.current_period_end) > new Date();
};

const goldButtonStyle: React.CSSProperties = {
  background: "linear-gradient(135deg, #C9A84C 0%, #E6C255 100%)",
  color: "#FFFFFF",
  border: "none",
  borderRadius: "999px",
  padding: "8px 18px",
  fontSize: "13px",
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: "0px 4px 12px rgba(201,168,76,0.35)",
  transition: "all 160ms ease",
  whiteSpace: "nowrap",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
};

const goldOutlineButtonStyle: React.CSSProperties = {
  background: "rgba(201,168,76,0.08)",
  color: "#5C4514",
  border: "1px solid rgba(201,168,76,0.45)",
  borderRadius: "999px",
  padding: "7px 16px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  transition: "all 160ms ease",
  whiteSpace: "nowrap",
};

const ProAccessControl = ({
  subscription,
  onGrantClick,
  onRevokeClick,
}: {
  subscription: AdminSubscriptionRow | null;
  onGrantClick: () => void;
  onRevokeClick: () => void;
}) => {
  const active = isSubscriptionActive(subscription);

  if (active && subscription?.source === "stripe") {
    return (
      <Badge variant="outline" className="rounded-full whitespace-nowrap">
        Stripe Pro · managed by Stripe
      </Badge>
    );
  }

  if (active && subscription?.source === "manual") {
    return (
      <button
        type="button"
        style={goldOutlineButtonStyle}
        onClick={onRevokeClick}
        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(201,168,76,0.16)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(201,168,76,0.08)"; }}
      >
        Revoke Pro
      </button>
    );
  }

  return (
    <button
      type="button"
      style={goldButtonStyle}
      onClick={onGrantClick}
      onMouseEnter={(e) => { e.currentTarget.style.filter = "brightness(1.06)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.filter = "none"; e.currentTarget.style.transform = "none"; }}
    >
      <span style={{ fontSize: "14px" }}>★</span>
      Grant Pro Access
    </button>
  );
};

const ProGrantDialog = ({
  open,
  loading,
  onClose,
  onSelect,
}: {
  open: boolean;
  loading: boolean;
  onClose: () => void;
  onSelect: (months: 1 | 3) => void;
}) => (
  <Dialog open={open} onOpenChange={(o) => !o && !loading && onClose()}>
    <DialogContent className="max-w-sm">
      <DialogHeader>
        <DialogTitle>Grant Pro Access</DialogTitle>
        <DialogDescription>
          Choose how long this user should have Pro access.
        </DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-2 gap-3 mt-2">
        <Button
          variant="outline"
          disabled={loading}
          onClick={() => onSelect(1)}
          className="h-16 rounded-xl"
        >
          1 Month
        </Button>
        <Button
          variant="outline"
          disabled={loading}
          onClick={() => onSelect(3)}
          className="h-16 rounded-xl"
        >
          3 Months
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

const ProRevokeDialog = ({
  open,
  loading,
  subscription,
  onClose,
  onSelect,
}: {
  open: boolean;
  loading: boolean;
  subscription: AdminSubscriptionRow | null;
  onClose: () => void;
  onSelect: (mode: "now" | "end_of_plan") => void;
}) => {
  const endDate = subscription?.current_period_end
    ? format(new Date(subscription.current_period_end), "MMM d, yyyy")
    : null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !loading && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Revoke Pro Access</DialogTitle>
          <DialogDescription>
            Choose when this user should lose Pro access.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 mt-2">
          <Button
            variant="destructive"
            disabled={loading}
            onClick={() => onSelect("now")}
            className="rounded-xl"
          >
            Revoke now
          </Button>
          <Button
            variant="outline"
            disabled={loading}
            onClick={() => onSelect("end_of_plan")}
            className="rounded-xl"
          >
            Revoke at end of plan
            {endDate ? ` (${endDate})` : ""}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};


export default UserDetailDialog;
