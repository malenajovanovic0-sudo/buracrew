import { supabase, supabaseAdmin } from "@/integrations/supabase/client";
import type { User } from "@/types";
import type { Tables } from "../types";

// Define ReferralCode interface locally since it's no longer in AuthContext
interface ReferralCode {
  id?: string;
  code: string;
  promoter_name: string;
  active: boolean;
  usageCount?: number;
  created_at?: Date;
}

// Extended user type that includes email from auth metadata
// Extended user type that includes email from auth metadata
type ExtendedUserData = Tables<"users"> & {
  email?: string;
  missing_fields?: string[];
  // we keep skipper_info nested on the user for admin use
  skipper_info?: any;
};


/**
 * Fetches all referral codes from the database and their usage counts
 */
export const fetchReferralCodes = async (): Promise<ReferralCode[]> => {
  try {
    const { data, error } = await supabase
      .from("referral_codes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Convert string dates to Date objects
    return data.map((code) => ({
      ...code,
      created_at: new Date(code.created_at),
    }));
  } catch (error) {
    console.error("Error fetching referral codes:", error);
    throw new Error("Failed to fetch referral codes");
  }
};

/**
 * Generates a new referral code
 * @param promoterName - Name of the promoter for the referral code
 */
export const generateReferralCode = async (
  promoterName: string
): Promise<ReferralCode> => {
  try {
    // Generate a random code (6 characters, uppercase)
    const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const { data, error } = await supabase
      .from("referral_codes")
      .insert({
        code: randomCode,
        promoter_name: promoterName,
        active: true,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    return {
      code: data.code,
      promoter_name: data.promoter_name,
      active: data.active,
      created_at: new Date(data.created_at),
    };
  } catch (error) {
    console.error("Error generating referral code:", error);
    throw new Error("Failed to generate referral code");
  }
};

// Simplified user type for referral system
type ReferredUser = Pick<
  User,
  "id" | "email" | "name" | "role" | "referred_by"
> & {
  profile_complete?: boolean;
  created_at?: Date;
};

interface ReferredUserResponse {
  user: ReferredUser;
  promoter_name: string;
}

export const fetchReferredUsers = async (): Promise<ReferredUserResponse[]> => {
  try {
    // First get all users who were referred using admin client to bypass RLS
    const { data: users, error: usersError } = await supabaseAdmin
      .from("users")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<User[]>();

    if (usersError) throw usersError;

    // Then get all referral codes
    const { data: codes, error: codesError } = await supabase
      .from("referral_codes")
      .select("code, promoter_name");

    if (codesError) throw codesError;

    const filteredUsers = users.filter((user) => user.referred_by !== null);

    // console.log("Filtered users:", filteredUsers);

    const {
      data: { users: authUsers },
      error: authUsersError,
    } = await supabaseAdmin.auth.admin.listUsers();

    if (authUsersError) throw authUsersError;

    // Map users to their referral codes
    return filteredUsers.map((user) => {
      const authUser = authUsers.find(
        (au: {
          id: string;
          user_metadata: { email: string };
          created_at: string;
        }) => au.id === user.id
      );
      const referralCode = codes.find((code) => code.code === user.referred_by);
      return {
        user: {
          id: user.id,
          email: authUser?.user_metadata.email,
          name: user.name,
          role: user.role,
          created_at: authUser?.created_at
            ? new Date(authUser.created_at)
            : undefined,
          referred_by: user.referred_by,
        },
        promoter_name: referralCode?.promoter_name || "Unknown",
      };
    });
  } catch (error) {
    console.error("Error fetching referred users:", error);
    throw new Error("Failed to fetch referred users");
  }
};

export const deleteReferralCode = async (code: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from("referral_codes")
      .delete()
      .eq("code", code);

    if (error) throw error;
  } catch (error) {
    console.error("Error deleting referral code:", error);
    throw new Error("Failed to delete referral code");
  }
};

export const toggleReferralCodeStatus = async (
  code: string,
  active: boolean
): Promise<void> => {
  try {
    const { error } = await supabase
      .from("referral_codes")
      .update({ active: active })
      .eq("code", code);

    if (error) throw error;
  } catch (error) {
    console.error("Error toggling referral code status:", error);
    throw new Error("Failed to toggle referral code status");
  }
};

export const fetchAllUsers = async () => {
  try {
    console.log("Starting fetchAllUsers...");

    // 1) Get all users from auth once
    const authUsersResponse = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });

    if (authUsersResponse.error) {
      console.error("Error fetching auth users:", authUsersResponse.error);
      throw authUsersResponse.error;
    }

    const authUsers = authUsersResponse.data?.users || [];

    if (authUsers.length === 0) {
      console.warn("No auth users found");
      return [];
    }

    // Build a quick lookup: id -> auth user
    const authUserMap = new Map(
      authUsers.map((au) => [au.id, au] as const)
    );

    // 2) Get all app users + skipper_info + charter_info in ONE query
    const { data: appUsers, error: appUsersError } = await supabaseAdmin
      .from("users")
      .select(
        `
          id,
          name,
          role,
          referred_by,
          created_at,
          updated_at,
          skipper_info(*),
          charter_info(*)
        `
      )
      .order("created_at", { ascending: false });

    if (appUsersError) {
      console.error("Error fetching app users:", appUsersError);
      throw appUsersError;
    }

    if (!appUsers || appUsers.length === 0) {
      console.warn("No rows in users table");
      return [];
    }

    const allUsers: ExtendedUserData[] = appUsers.map((row: any) => {
      const authUser = authUserMap.get(row.id);

      const extendedUserData: ExtendedUserData = {
        ...(row as Tables<"users">),
        email: authUser?.user_metadata?.email,
        missing_fields: [],
      };

      // Supabase returns joins as arrays — unwrap to a plain object
      const rawSkipperInfo = row.skipper_info;
      (extendedUserData as any).skipper_info = Array.isArray(rawSkipperInfo)
        ? (rawSkipperInfo[0] ?? null)
        : (rawSkipperInfo ?? null);

      // adds the charter copany's profile fields into the user object
      // so the "missing fields" check can read them directly
      if (row.role === "charter" && row.charter_info) {
        Object.assign(extendedUserData, row.charter_info);
      }

      return extendedUserData;
    });

    if (allUsers.length > 0) {
      console.log("Sample user:", allUsers[0]);
    }

    return allUsers;
  } catch (error) {
    console.error("Error fetching all users:", error);
    throw new Error("Failed to fetch users");
  }
};

export const fetchBroadcastMessages = async () => {
  const { data, error } = await supabaseAdmin
    .from("messages")
    .select("*")
    .eq("broadcast", true)
    .is("to_user_id", null)
    .order("sent_at", { ascending: false });

  if (error) {
    console.error("Error fetching broadcast messages:", error);
    throw new Error("Failed to fetch broadcast messages");
  }
  return data ?? [];
};

export const sendMessageToUser = async (
  user: User,
  userId: string | null,
  message: string
) => {
  try {
    if (!userId) {
      const { error: msgError } = await supabaseAdmin.from("messages").insert({
        from_user_id: user.id,
        to_user_id: null,
        message,
        broadcast: true,
      });

      if (msgError) throw msgError;

      const { error: emailError } = await supabase.functions.invoke(
        "broadcast-email",
        {
          body: { from_id: user.id, message },
        }
      );

      if (emailError) throw emailError;
      return;
    }

    const { error: msgError } = await supabaseAdmin.from("messages").insert({
      from_user_id: user.id,
      to_user_id: userId,
      message,
      broadcast: false,
    });

    if (msgError) throw msgError;

    const { error: emailError } = await supabase.functions.invoke(
      "message-email",
      {
        body: { to_id: userId, from_id: user.id, message: message },
      }
    );

    if (emailError) throw emailError;
  } catch (error) {
    console.error("Error sending message to user:", error);
    throw new Error("Failed to send message to user");
  }
};


/**
 * Interface for user document objects
 */
export interface UserDocument {
  id: string;
  name: string;
  url: string;
  type: string;
  uploaded_at: Date;
}

/**
 * Fetch all documents associated with a specific user
 * @param userId - The ID of the user to fetch documents for
 */
export const fetchUserDocuments = async (
  userId: string
): Promise<UserDocument[]> => {
  try {
    // Get the user to access their document fields
    const documents: UserDocument[] = [];

    // Fetch the user data first
    const { data: userData, error: userError } = await supabaseAdmin
      .from("users")
      .select(
        `
        *,
        skipper_info(*)
      `
      )
      .eq("id", userId)
      .single();

    if (userError) {
      console.error("Error fetching user data:", userError);
      return [];
    }

    // If no user found, return empty array
    if (!userData) {
      return [];
    }

    // Check for standard document fields in the user object
    const documentFields = [
      {
        key: "identification_proof",
        name: "Identification Proof",
        type: "identity",
      },
      {
        key: "identification_proof_back",
        name: "Back Of Identification Proof",
        type: "back identity",
      },
      { key: "skipper_license", name: "Skipper License", type: "license" },
      { key: "logbook_file", name: "Logbook", type: "logbook" },
      { key: "testimonial_file", name: "Testimonials", type: "testimonial" },
    ];

    const { data: signedUrldata, error: signedUrlError } =
      await supabaseAdmin.storage.from("user-info").list(userId);

    if (signedUrlError) {
      console.error("Error fetching signed URLs:", signedUrlError);
      return [];
    }

    const files = signedUrldata?.filter((file) => file.name.startsWith("."));
    console.log("Files:", files);

    // Add each document field that exists
    for (const field of documentFields) {
      if (userData && userData[field.key]) {
        // Get a signed URL if it's a storage path
        let url = userData[field.key];

        // If the URL looks like a storage path and not a full URL
        if (url && typeof url === "string" && !url.startsWith("http")) {
          try {
            const { data: signedUrlData } = await supabaseAdmin.storage
              .from("documents")
              .createSignedUrl(url, 60 * 60); // 1 hour expiry

            if (signedUrlData) {
              url = signedUrlData.signedUrl;
            }
          } catch (e) {
            console.error(`Error getting signed URL for ${field.key}:`, e);
            // Keep the original URL if there's an error
          }
        }

        documents.push({
          id: `${userId}-${field.key}`,
          name: field.name,
          url: url,
          type: field.type,
          uploaded_at: userData.updated_at
            ? new Date(userData.updated_at)
            : new Date(),
        });
      }
    }

    return documents;
  } catch (error) {
    console.error("Error in fetchUserDocuments:", error);
    // Return empty array instead of throwing to prevent UI errors
    return [];
  }
};

export interface AdminSubscriptionRow {
  id: string;
  user_id: string;
  status: string;
  source: "stripe" | "manual";
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

export async function getAdminSubscription(
  userId: string
): Promise<AdminSubscriptionRow | null> {
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .select("id, user_id, status, source, current_period_end, cancel_at_period_end")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching subscription for admin:", error);
    return null;
  }
  return (data as AdminSubscriptionRow | null) ?? null;
}

export async function grantProManually(
  userId: string,
  durationMonths: 1 | 3
): Promise<void> {
  const periodEnd = new Date();
  periodEnd.setMonth(periodEnd.getMonth() + durationMonths);

  const { error } = await supabaseAdmin.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_customer_id: "manual",
      stripe_subscription_id: "manual",
      price_id: "manual",
      status: "active",
      source: "manual",
      current_period_start: new Date().toISOString(),
      current_period_end: periodEnd.toISOString(),
      cancel_at_period_end: false,
      canceled_at: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) {
    console.error("Error granting manual Pro:", error);
    throw new Error("Failed to grant Pro access");
  }
}

export async function revokeProManually(
  userId: string,
  mode: "now" | "end_of_plan"
): Promise<void> {
  if (mode === "now") {
    const { error } = await supabaseAdmin
      .from("subscriptions")
      .delete()
      .eq("user_id", userId)
      .eq("source", "manual");

    if (error) {
      console.error("Error revoking manual Pro:", error);
      throw new Error("Failed to revoke Pro access");
    }
    return;
  }

  // end_of_plan: mark for expiry; cron job deletes the row after current_period_end
  const { error } = await supabaseAdmin
    .from("subscriptions")
    .update({
      cancel_at_period_end: true,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("source", "manual");

  if (error) {
    console.error("Error scheduling manual Pro revoke:", error);
    throw new Error("Failed to schedule revoke");
  }
}

export async function getAdminCharterBookings(charterId: string) {
  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select('*')
    .eq('charter_id', charterId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching admin charter bookings:', error);
    return [];
  }
  return (data ?? []);
}

export async function getAdminSkipperBookings(skipperId: string) {
  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select('*')
    .eq('skipper_id', skipperId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching admin skipper bookings:', error);
    return [];
  }
  return (data ?? []);
}
