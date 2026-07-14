import { MessageProps } from "@/components/dashboard/messages/types";
import { urlCache } from "@/utils/urlCache";
import { supabase, supabaseAdmin } from "../client";
import { Database } from "../types";

/** Resize + compress an image file to max 800px on longest side, JPEG 85%.
 * This is so profile pictures load quicker
 */
async function compressProfilePhoto(file: File): Promise<File> {
  const MAX_PX = 1200;
  const QUALITY = 0.85;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const { width, height } = img;
      const scale = Math.min(1, MAX_PX / Math.max(width, height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error('Canvas toBlob failed'));
          resolve(new File([blob], 'profile_photo.jpg', { type: 'image/jpeg' }));
        },
        'image/jpeg',
        QUALITY
      );
    };
    img.onerror = reject;
    img.src = objectUrl;
  });
}

// Simple cache for documents to prevent duplicate fetches
const documentsCache = new Map<string, { data: any[]; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/** Clears cached results so when getDocuments gets called, it hits Supabase storage
 * and picks up the new file rather than returning the old list. */
export function invalidateDocumentsCache(userId: string) {
  documentsCache.delete(userId);
}

type FileUpload = {
  file: File;
  type:
  | "proof_of_id"
  | "license"
  | "logbook"
  | "testimonial"
  | "profile_photo"
  | "insurance";
};

export async function getDocuments(userId: string) {
  // Check cache first
  const cached = documentsCache.get(userId);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    console.log("getDocuments: Using cached data for", userId);
    return cached.data;
  }

  console.log("getDocuments: Fetching fresh data for", userId);

  // generate URLs for each one
  const { data, error } = await supabase.storage.from("user-info").list(userId);

  if (error) {
    console.error("Error fetching documents:", error);
    return [];
  }

  const documents: { type: string; name: string; path: string; url: string }[] = [];
  console.log("getDocuments data:", data);

  // generate urls for each file
  for (const file of data) {
    const { data, error } = await supabase.storage
      .from("user-info")
      .createSignedUrl(`${userId}/${file.name}`, 3600);

    if (error) {
      console.error("Error creating signed URL:", error);
      return [];
    }

    // filter out emptyFolderPlaceholder
    if (file.name === ".emptyFolderPlaceholder") {
      continue;
    }

    documents.push({
      type: file.name.split(".")[0],
      name: file.name,
      path: `${userId}/${file.name}`,
      url: data.signedUrl,
    });
  }

  // Cache the results
  documentsCache.set(userId, {
    data: documents,
    timestamp: Date.now(),
  });

  return documents;
}

const DOC_TYPE_LABELS: Record<string, string> = {
  proof_of_id: "Proof of ID",
  proof_of_id_back: "Proof of ID (Back)",
  license: "License",
  logbook: "Logbook",
  testimonial: "Testimonial",
  insurance: "Insurance",
};

/**
 * Fetch all documents for a skipper for display to a charter.
 * Uses supabaseAdmin to bypass RLS (charters cannot read other users' storage).
 * Excludes profile_photo.
 */
export async function getSkipperDocumentsForCharter(
  skipperId: string
): Promise<{ type: string; label: string; url: string }[]> {
  const { data, error } = await supabaseAdmin.storage
    .from("user-info")
    .list(skipperId);

  if (error || !data) return [];

  const files = data.filter(
    (f) =>
      f.name !== ".emptyFolderPlaceholder" &&
      !f.name.startsWith("profile_photo")
  );

  const { data: signedData, error: signedError } = await supabaseAdmin.storage
    .from("user-info")
    .createSignedUrls(
      files.map((f) => `${skipperId}/${f.name}`),
      3600
    );

  if (signedError || !signedData) return [];

  return signedData
    .filter((s) => s.signedUrl)
    .map((s) => {
      const fileName = s.path.split("/").pop() ?? "";
      const docType = fileName.split(".")[0];
      return {
        type: docType,
        label: DOC_TYPE_LABELS[docType] ?? docType,
        url: s.signedUrl,
      };
    });
}

// Upload skipper documents to storage and update user record in database
export async function uploadSkipperDocuments(
  userId: string,
  files: FileUpload[]
): Promise<{ success: boolean; error?: string }> {
  // console.log("uploading skipper documents", userId, files);
  try {
    // Upload files to storage
    const uploadPromises = files.map(async ({ file, type }) => {
      const uploadFile = type === 'profile_photo' ? await compressProfilePhoto(file) : file;
      const fileExt = uploadFile.name.split(".").pop();
      const fileName = `${userId}/${type}.${fileExt}`;

      // First list all files in the user's directory
      const { data: existingFiles } = await supabase.storage
        .from("user-info")
        .list(userId);

      if (existingFiles) {
        // Find and remove any existing files of the same type
        const filesToRemove = existingFiles
          .filter((f) => f.name.startsWith(type + "."))
          .map((f) => `${userId}/${f.name}`);

        if (filesToRemove.length > 0) {
          // console.log(`Removing old files:`, filesToRemove);
          await supabase.storage
            .from("user-info")
            .remove(filesToRemove)
            .catch((error) => {
              console.error(`Error removing old files:`, error);
            });
        }
      }

      const { error: uploadError } = await supabase.storage
        .from("user-info")
        .upload(fileName, uploadFile);

      if (uploadError) {
        throw new Error(`Failed to upload ${type}: ${uploadError.message}`);
      }

      // Invalidate cache for this specific file type
      if (type === "profile_photo") {
        urlCache.invalidate(`profile_photo_${userId}`);
      }

      return { type, path: fileName };
    });

    const uploadedFiles = await Promise.all(uploadPromises);

    // Invalidate any cached URLs for this user's files
    urlCache.invalidateByPrefix(`${userId}_`);

    // If a profile photo was uploaded, persist its path to skipper_info
    const photoUpload = uploadedFiles.find((f) => f.type === "profile_photo");
    if (photoUpload) {
      await supabaseAdmin
        .from("skipper_info")
        .update({ profile_photo_path: photoUpload.path })
        .eq("id", userId);
    }

    return { success: true };
  } catch (error) {
    console.error("Error uploading skipper documents:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}
// helper to validate uuid so no console errors pop due to this
export const isUuid = (v: unknown): v is string =>
  typeof v === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export async function getUserName(user_id: string): Promise<string | null> {
  if (!isUuid(user_id)) return null;
  const { data, error } = await supabase
    .from("users")
    .select("name")
    .eq("id", user_id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching user name:", error);
    return null;
  }
  return data?.name ?? null;
}
/** Fetch profile photo URLs for multiple users in 2 round-trips max:
 */
export async function batchGetProfilePhotoUrls(
  userIds: string[]
): Promise<Record<string, string>> {
  if (userIds.length === 0) return {};

  // Separate cached from uncached
  const result: Record<string, string> = {};
  const needFetch: string[] = [];

  for (const id of userIds) {
    const cached = urlCache.get(`profile_photo_${id}`);
    if (cached) {
      result[id] = cached;
    } else {
      needFetch.push(id);
    }
  }

  if (needFetch.length === 0) return result;

  // Step 1: list all uncached user dirs in parallel
  const listings = await Promise.all(
    needFetch.map(async (id) => {
      const { data: files } = await supabaseAdmin.storage.from("user-info").list(id);
      const photo = files?.find((f) => f.name.startsWith("profile_photo."));
      return { id, path: photo ? `${id}/${photo.name}` : null };
    })
  );

  const withPhoto = listings.filter((l) => l.path !== null) as {
    id: string;
    path: string;
  }[];

  if (withPhoto.length === 0) return result;

  // Step 2: one batch signed-URL request for all paths
  const { data: signed } = await supabaseAdmin.storage
    .from("user-info")
    .createSignedUrls(
      withPhoto.map((l) => l.path),
      3600
    );

  for (let i = 0; i < withPhoto.length; i++) {
    const url = signed?.[i]?.signedUrl;
    if (url) {
      result[withPhoto[i].id] = url;
      urlCache.set(`profile_photo_${withPhoto[i].id}`, url, 3300);
    }
  }

  return result;
}

/** One-time backfill: scans storage for existing profile photos and writes
 *  their path into skipper_info.profile_photo_path for all skippers that
 *  don't have it set yet.
 *  Returns the number of rows updated.
 */
export async function backfillProfilePhotoPaths(): Promise<number> {
  const { data: skippers, error } = await supabaseAdmin
    .from('skipper_info')
    .select('id')
    .is('profile_photo_path', null);

  if (error || !skippers) return 0;

  const updates = await Promise.all(
    skippers.map(async ({ id }) => {
      const { data: files } = await supabaseAdmin.storage.from('user-info').list(id);
      const photo = files?.find((f) => f.name.startsWith('profile_photo.'));
      if (!photo) return false;

      const path = `${id}/${photo.name}`;
      await supabaseAdmin
        .from('skipper_info')
        .update({ profile_photo_path: path })
        .eq('id', id);
      return true;
    })
  );

  return updates.filter(Boolean).length;
}

/** One-time backfill: downloads, compresses, and re-uploads existing profile
 *  photos that are larger than maxBytes (default 300 KB).
 */
export async function backfillCompressProfilePhotos(
  maxBytes = 300 * 1024,
  onProgress?: (done: number, total: number) => void
): Promise<{ compressed: number; skipped: number; failed: number }> {
  const { data: rows, error } = await supabaseAdmin
    .from('skipper_info')
    .select('id, profile_photo_path')
    .not('profile_photo_path', 'is', null);

  if (error || !rows) return { compressed: 0, skipped: 0, failed: 0 };

  let compressed = 0, skipped = 0, failed = 0;

  for (let i = 0; i < rows.length; i++) {
    const { id, profile_photo_path: path } = rows[i] as { id: string; profile_photo_path: string };
    onProgress?.(i, rows.length);

    try {
      // Download the existing file
      const { data: blob, error: dlErr } = await supabaseAdmin.storage
        .from('user-info')
        .download(path);

      if (dlErr || !blob) { failed++; continue; }

      // Skip if already small enough
      if (blob.size <= maxBytes) { skipped++; continue; }

      const originalFile = new File([blob], path.split('/').pop()!, { type: blob.type || 'image/jpeg' });
      const compressed_file = await compressProfilePhoto(originalFile);

      // Re-upload in place (same path but always .jpg now)
      const newPath = `${id}/profile_photo.jpg`;
      await supabaseAdmin.storage.from('user-info').remove([path]);
      const { error: upErr } = await supabaseAdmin.storage
        .from('user-info')
        .upload(newPath, compressed_file, { upsert: true });

      if (upErr) { failed++; continue; }

      // Update path in DB if it changed (e.g. was .png before)
      if (newPath !== path) {
        await supabaseAdmin
          .from('skipper_info')
          .update({ profile_photo_path: newPath })
          .eq('id', id);
      }

      // Invalidate cache
      urlCache.invalidate(`profile_photo_${id}`);
      compressed++;
    } catch {
      failed++;
    }
  }

  onProgress?.(rows.length, rows.length);
  return { compressed, skipped, failed };
}

export type PublicSkipperProfile = {
  id: string;
  crewId: string;
  name: string;
  role: string;
  avatar: string;
  BURA_ID: string;
  city: string;
  country_of_residence: string;
  years_experience: string;
  skipper_license: string;
  spoken_languages: string[];
  education_level: string | null;
  educational_certifications: string | null;
  booking_partners: string[];
  roles: string[];
  vessel_experience: string[];
  work_locations: string[];
  preferences: any;
  professional_bio: string;
  phone_number: string;
  whatsapp_number: string;
  other_certifications: string | string[];
  other_licenses: string | string[];
  availability: string;
  insurance: boolean;
  insurance_expiry: string | null;
  previous_companies: string | null;
  city_of_birth: string | null;
  country_of_birth: string | null;
  passport_id_number: string | null;
  isPro: boolean;
};

export async function getPublicSkipperProfileByBuraId(buraId: string): Promise<{
  profile: PublicSkipperProfile | null;
  photoUrl: string | null;
}> {
  if (!buraId) {
    return { profile: null, photoUrl: null };
  }

  const { data: infoData, error: infoError } = await supabase
    .from("skipper_info")
    .select("id")
    .eq("BURA_ID", buraId)
    .maybeSingle();

  if (infoError || !infoData?.id) {
    if (infoError) {
      console.error("Error fetching skipper by BURA_ID:", infoError);
    }
    return { profile: null, photoUrl: null };
  }

  const { data, error } = await supabase
    .from("users")
    .select("id, name, skipper_info(*)")
    .eq("id", infoData.id)
    .maybeSingle();

  if (error || !data) {
    if (error) {
      console.error("Error fetching public skipper profile:", error);
    }
    return { profile: null, photoUrl: null };
  }

  const info = Array.isArray(data.skipper_info)
    ? data.skipper_info[0]
    : data.skipper_info;

  if (!info) {
    return { profile: null, photoUrl: null };
  }

  let preferences: any = null;

  if (info.preferences) {
    if (typeof info.preferences === "string") {
      try {
        preferences = JSON.parse(info.preferences);
      } catch {
        preferences = null;
      }
    } else {
      preferences = info.preferences;
    }
  }

  const { data: proSub } = await supabaseAdmin
    .from("subscriptions")
    .select("status, current_period_end")
    .eq("user_id", data.id)
    .in("status", ["active", "trialing"])
    .maybeSingle();
  const isPro = !!(proSub?.current_period_end &&
    new Date(proSub.current_period_end) > new Date());

  const profile: PublicSkipperProfile = {
    id: data.id,
    crewId: data.id,
    name: data.name ?? "Unknown",
    role: "Skipper",
    avatar: "",
    BURA_ID: info.BURA_ID ?? "",
    city: info.city ?? "",
    country_of_residence: info.country_of_residence ?? "",
    years_experience: String(info.years_experience ?? "0"),
    skipper_license: info.skipper_license ?? "",
    spoken_languages: info.spoken_languages ?? [],
    education_level: info.education_level ?? null,
    educational_certifications: info.educational_certifications ?? null,
    booking_partners: info.booking_partners ?? [],
    roles: info.roles ?? [],
    vessel_experience: info.vessel_experience ?? [],
    work_locations: info.work_locations ?? [],
    preferences,
    professional_bio: info.professional_bio ?? "",
    phone_number: info.phone_number ?? "",
    whatsapp_number: info.whatsapp_number ?? "",
    other_certifications: info.other_certifications ?? "",
    other_licenses: info.other_licenses ?? "",
    availability: "Year-round",
    insurance: info.insurance ?? false,
    insurance_expiry: info.insurance_expiry ?? null,
    previous_companies: info.previous_companies ?? null,
    city_of_birth: info.city_of_birth ?? null,
    country_of_birth: info.country_of_birth ?? null,
    passport_id_number: info.passport_id_number ?? null,
    isPro,
  };

  const photoUrl = await getProfilePhotoUrl(data.id);
  return { profile, photoUrl };
}

// get profile photo url
export async function getProfilePhotoUrl(user_id: string) {
  // console.log("getProfilePhotoUrl called with user_id:", user_id);

  if (!user_id) {
    // console.log("No user_id provided to getProfilePhotoUrl");
    return null;
  }

  // Create a cache key for this user's profile photo
  const cacheKey = `profile_photo_${user_id}`;

  // Check if we have a cached URL
  const cachedUrl = urlCache.get(cacheKey);
  if (cachedUrl) {
    // console.log("Using cached profile photo URL for user:", user_id);
    return cachedUrl;
  }

  try {
    // First get the file info
    const { data: files, error: listError } = await supabaseAdmin.storage
      .from("user-info")
      .list(user_id);

    if (listError) {
      console.error("Error listing files:", listError);
      return null;
    }

    // Look for any file that starts with profile_photo
    const profilePhoto = files?.find((file) =>
      file.name.startsWith("profile_photo.")
    );

    if (!profilePhoto) {
      return null;
    }

    const fileName = `${user_id}/${profilePhoto.name}`;

    const { data, error } = await supabaseAdmin.storage
      .from("user-info")
      .createSignedUrl(fileName, 3600); // 1 hour expiry

    if (error) {
      console.error("Error in createSignedUrl:", error);
      console.error("Error details:", {
        message: error.message,
        name: error.name,
      });
      return null;
    }

    if (!data?.signedUrl) {
      console.error("No signed URL returned for:", fileName);
      console.error("Response data:", data);
      return null;
    }

    // Cache the URL for 55 minutes (slightly less than the 1 hour expiry)
    urlCache.set(cacheKey, data.signedUrl, 3300);

    // console.log("Successfully generated signed URL for:", fileName);
    return data.signedUrl;
  } catch (error) {
    console.error("Unexpected error in getProfilePhotoUrl:", error);
    if (error instanceof Error) {
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
      });
    }
    return null;
  }
}

// delete profile photo
export async function deleteProfilePhoto(userId: string) {
  const { data: files } = await supabase.storage
    .from("user-info")
    .list(userId, {
      limit: 1,
      search: "profile_photo",
    });

  if (files && files.length > 0) {
    const { error } = await supabase.storage
      .from("user-info")
      .remove([`${userId}/${files[0].name}`]);

    if (error) {
      console.error("Error deleting profile photo:", error);
      return { success: false, error };
    }

    // Invalidate the cache for this user's profile photo
    urlCache.invalidate(`profile_photo_${userId}`);
  }

  return { success: true };
}

export async function deleteAccount(userID: string) {
  // console.log("deleting account with ID:", userID);
  const { data, error } = await supabaseAdmin.auth.admin.deleteUser(userID);
  // console.log("deleteAccount data:", data);
  // console.log("deleteAccount error:", error);

  if (error) {
    throw new Error(`Failed to delete user account: ${error.message}`);
  }
}

export async function updateUserProfile(
  userID: string,
  profileData: Partial<Database["public"]["Tables"]["users"]["Update"]>
) {
  const { error } = await supabase
    .from("users")
    .update(profileData)
    .eq("id", userID);
  if (error) {
    throw new Error(`Failed to update user profile: ${error.message}`);
  }
}

export async function createToken(userID: string) {
  // delete old token
  const { error: deleteError } = await supabase
    .from("tokens")
    .delete()
    .eq("user_id", userID);
  if (deleteError) {
    throw new Error(`Failed to delete old token: ${deleteError.message}`);
  }
  const { data, error } = await supabase
    .from("tokens")
    .insert({ user_id: userID })
    .select();
  if (error || !data?.length) {
    throw new Error(
      `Failed to create token: ${error?.message || "No data returned"}`
    );
  }
  return data[0].token;
}

export async function getProfileByToken(token: string) {
  const { data: tokenData, error: tokenError } = await supabase
    .from("tokens")
    .select("user_id")
    .eq("token", token);
  if (tokenError) {
    throw new Error(`Failed to get profile by token: ${tokenError.message}`);
  }
  if (!tokenData || tokenData.length === 0) {
    throw new Error("Token not found");
  }

  // Get the auth user email
  const { data: authEmail, error: emailError } = await supabase.rpc(
    "get_user_email",
    { user_id: tokenData[0].user_id }
  );

  if (emailError) {
    console.error("Error getting auth user email:", emailError);
  }

  // console.log("Auth email from RPC:", authEmail);

  // Get the profile data
  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select(
      `
      *,
      skipper_locations!user_id (
        id,
        current_marina,
        next_destination,
        next_arrival_date,
        last_updated
      )
    `
    )
    .eq("id", tokenData[0].user_id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Failed to get profile: ${profileError.message}`);
  }

  if (!profile) {
    throw new Error("Profile not found");
  }

  // console.log("Full profile data:", JSON.stringify(profile, null, 2));
  // console.log("Skipper ID number:", profile.skipper_id_number);
  // console.log("Skipper location data:", profile.skipper_locations?.[0]);

  const skipperLocation = profile.skipper_locations || null;
  const lastUpdated = skipperLocation?.last_updated || profile.updated_at;

  // Return the profile with the auth email
  return {
    user: {
      ...profile,
      email: authEmail,
    },
    skipperLocation,
    lastUpdated,
  };
}

export async function getProfileById(userId: string) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select(
      `
      *,
      skipper_locations!user_id (
        id,
        current_marina,
        next_destination,
        next_arrival_date,
        last_updated
      )
    `
    )
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Failed to get profile: ${profileError.message}`);
  }

  if (!profile) {
    throw new Error("Profile not found");
  }

  // console.log("Full profile data:", JSON.stringify(profile, null, 2));
  // console.log("Skipper ID number:", profile.skipper_id_number);
  // console.log("Skipper location data:", profile.skipper_locations?.[0]);

  const skipperLocation = profile.skipper_locations || null;
  const lastUpdated = skipperLocation.last_updated || profile.updated_at;

  return {
    user: profile,
    skipperLocation,
    lastUpdated,
  };
}

export async function getSkipperLocation(userId: string) {
  if (!userId) {
    throw new Error("User ID is required");
  }

  const { data: location, error } = await supabase
    .from("skipper_locations")
    .select(
      `
      id,
      current_marina,
      next_destination,
      next_arrival_date,
      last_updated
    `
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching skipper location:", error);
    return null;
  }

  return location;
}


/**
 * The function `setRead` updates messages in a database to mark them as read for a specific user.
 * @param {string} userId - The `userId` parameter in the `setRead` function is a string that
 * represents the user ID of the recipient of the messages that are being updated to mark as read.
 */
export async function setRead(userId: string, message: MessageProps[]) {
  try {
    // take the message object
    // update read property for userID in message object
    message.forEach(async (msg) => {
      // Initialize read object if it's null
      if (!msg.read) {
        msg.read = {} as { [userId: string]: boolean };
      }
      msg.read[userId] = true;

      const { data, error } = await supabase
        .from("messages")
        .update({
          read: msg.read,
        })
        .eq("id", msg.id);

      if (error) {
        console.error("Error updating message:", error);
        return false;
      }
    });

    return true;
  } catch (e) {
    console.error("Unexpected error in setRead:", e);
    return false;
  }
}

export async function sendMessage(
  from_user: string,
  to_user: string,
  message: string
) {
  const { error } = await supabase.from("messages").insert({
    from_user_id: from_user,
    to_user_id: to_user,
    message: message,
  });

  if (error) {
    console.error("Error sending message:", error);
  }
}

export async function getPublicTrips(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("logbook_data")
    .select("*")
    .eq("skipper_id", userId)
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Error fetching public trips:", error);
    return [];
  }

  return data;
}

export async function getTrips(userId: string) {
  const { data, error } = await supabase
    .from("logbook_data")
    .select("*")
    .eq("skipper_id", userId)
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Error fetching trips:", error);
    return [];
  }

  return data;
}

export async function storeTrip(userID: string, tripData: any) {
  const { error } = await supabase.from("logbook_data").insert({
    skipper_id: userID,
    trip_name: tripData.trip_name,
    start_date: tripData.start_date,
    end_date: tripData.end_date,
    starting_marina: tripData.starting_marina,
    ending_marina: tripData.ending_marina,
    vessel_type: tripData.vessel_type,
    vessel_name: tripData.vessel_name,
    vessel_length: tripData.vessel_length,
    booking: tripData.booking || false,
  });

  if (error) {
    console.error("Error storing trip:", error);
    return { success: false, error };
  }

  return { success: true };
}

export async function updateProfile(
  userId: string,
  email?: string,
  phone_number?: string
) {
  const { error } = await supabase.auth.updateUser({ email });

  const { error: userError } = await supabase
    .from("users")
    .update({ phone_number } as any)
    .eq("id", userId);

  if (error || userError) {
    console.error("Error updating profile:", error || userError);
    return { success: false, error: error || userError };
  }

  return { success: true };
}

export async function addRoute(tripId: string, routeData: any) {
  // Format the data to match the routes table structure
  // Use type assertion to bypass TypeScript's type checking
  const routeDataForDb = {
    trip_id: tripId,
    start_date:
      routeData.date instanceof Date
        ? routeData.date.toISOString()
        : routeData.date,
    end_date:
      routeData.date instanceof Date
        ? routeData.date.toISOString()
        : routeData.date,
    start_port: routeData.departurePort,
    end_port: routeData.arrivalPort,
    distance: routeData.nauticalMiles,
    engine_hours: routeData.engineHours,
    notes: routeData.remarks || "",
    weather: routeData.weather
  };

  const { error } = await supabase.from("routes").insert(routeDataForDb as any);

  if (error) {
    console.error("Error storing route:", error);
    return { success: false, error };
  }

  return { success: true };
}

export async function getRoutes(tripId: string) {
  // Convert tripId string to a number as required by the database schema
  const tripIdNumber = parseInt(tripId, 10);

  const { data, error } = await supabaseAdmin
    .from("routes")
    .select("*")
    .eq("trip_id", tripIdNumber);

  if (error) {
    console.error("Error fetching routes:", error);
    return [];
  }

  return data;
}

export async function getUploadedFiles(userId: string) {
  // Create a cache key for the file listing
  const cacheKey = `files_list_${userId}`;

  // Check if we have a cached file list (cache for a shorter time - 5 minutes)
  const cachedFileList = urlCache.get(cacheKey);
  if (cachedFileList) {
    try {
      return JSON.parse(cachedFileList);
    } catch (e) {
      // If parsing fails, invalidate the cache entry
      urlCache.invalidate(cacheKey);
    }
  }

  const { data, error } = await supabaseAdmin.storage.from("user-info").list(userId);

  if (error) {
    console.error("Error fetching uploaded files:", error);
    return [];
  }

  // Cache the file list for 5 minutes
  if (data) {
    urlCache.set(cacheKey, JSON.stringify(data), 300); // 5 minutes
  }

  return data;
}

/**
 * Fetches detailed skipper information from the skipper_info table by user ID
 * @param userId The user ID to fetch skipper info for
 * @returns The skipper info data or null if not found
 */
export async function getSkipperInfoById(userId: string) {
  try {
    const { data, error } = await supabase
      .from("skipper_info")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      if (error.code === "PGRST116") {
        console.log(`No skipper_info record found for user ${userId}`);
        return null;
      }
      console.error("Error fetching skipper info:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Unexpected error fetching skipper info:", error);
    return null;
  }
}

export async function updateInfo(
  profileData: Partial<
    Database["public"]["Tables"]["skipper_info"]["Update"]
  > & { id: string }
) {
  const { data, error } = await supabase
    .from("skipper_info")
    .select("*")
    .eq("id", profileData.id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching skipper info:", error);
    return { success: false, error };
  }

  if (!data) {
    // No record found, insert a new one
    const { error } = await supabase
      .from("skipper_info")
      .insert(profileData)
      .select()
      .maybeSingle();

    if (error) {
      console.error("Error inserting skipper info:", error);
      return { success: false, error };
    }

    return { success: true };
  }

  const { error: updateError } = await supabase
    .from("skipper_info")
    .update(profileData)
    .eq("id", profileData.id);

  if (updateError) {
    console.error("Error updating info:", updateError);
    return { success: false, error: updateError };
  }

  return { success: true };
}

export async function submitSkipperReview(
  skipperId: string,
  charterId: string,
  bookingId: string,
  rating: number,
  reviewText: string
): Promise<{ success: boolean; error?: any }> {
  const { error } = await supabaseAdmin
    .from("reviews")
    .upsert(
      { skipper_id: skipperId, charter_id: charterId, booking_id: bookingId, rating, review: reviewText || null },
      { onConflict: "booking_id" }
    );

  if (error) {
    console.error("Error submitting skipper review:", error);
    return { success: false, error };
  }

  return { success: true };
}

export type SkipperReview = {
  id: string;
  created_at: string;
  charter_id: string;
  rating: number;
  review: string | null;
};

export async function getSkipperReviews(skipperId: string): Promise<(SkipperReview & { booking_id: string })[]> {
  const { data, error } = await supabaseAdmin
    .from("reviews")
    .select("id, created_at, charter_id, booking_id, rating, review")
    .eq("skipper_id", skipperId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching skipper reviews:", error);
    return [];
  }

  return (data ?? []) as (SkipperReview & { booking_id: string })[];
}

export async function getCharterReviews(charterId: string): Promise<(SkipperReview & { booking_id: string })[]> {
  const { data, error } = await supabaseAdmin
    .from("reviews")
    .select("id, created_at, charter_id, booking_id, rating, review")
    .eq("charter_id", charterId);

  if (error) {
    console.error("Error fetching charter reviews:", error);
    return [];
  }

  return (data ?? []) as (SkipperReview & { booking_id: string })[];
}

export async function updateSkipperInfo(
  data: Partial<Database["public"]["Tables"]["skipper_info"]["Update"]>
) {
  Object.keys(data).forEach((key) => {
    if (data[key] === undefined) delete data[key];
  });

  const { error } = await supabase
    .from("skipper_info")
    .update(data)
    .eq("id", data.id);

  if (error) {
    console.error("Error updating skipper info:", error);
    return { success: false, error };
  }

  return { success: true };
}

// Get skipper booking stats for the current month 
export async function getSkipperMonthlyStats(skipperId: string): Promise<{
  requestsThisMonth: number;
  earnedThisMonth: number;
}> {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const { data, error } = await supabaseAdmin
    .from("bookings")
    .select("status, budget")
    .eq("skipper_id", skipperId)
    .gte("created_at", monthStart);

  if (error) {
    console.error("Error fetching skipper monthly stats:", error);
    return { requestsThisMonth: 0, earnedThisMonth: 0 };
  }

  const rows = data ?? [];
  const requestsThisMonth = rows.length;
  const earnedThisMonth = rows
    .filter((r) => r.status === "completed")
    .reduce((sum, r) => sum + (Number(r.budget) || 0), 0);

  return { requestsThisMonth, earnedThisMonth };
}
