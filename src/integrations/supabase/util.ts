import { supabase, supabaseAdmin } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { urlCache } from "@/utils/urlCache";
import { invalidateDocumentsCache } from "@/integrations/supabase/util/skipper";

type FileUpload = {
  file: File;
  type:
  | "proof_of_id"
  | "proof_of_id_back"
  | "license"
  | "logbook"
  | "testimonial"
  | "profile_photo"
  | "insurance";
};

// makes sure that the referral code is valid before sending an email
export async function validateReferralCode(referralCode?: string) {
  if (!referralCode) return;

  const { data, error } = await supabaseAdmin
    .from("referral_codes")
    .select("code, active")
    .eq("code", referralCode)
    .maybeSingle();

  if (error) throw error;

  const isValid = !!data && (data.active ?? true) === true;
  if (!isValid) {
    throw new Error("Invalid or inactive referral code.");
  }
}

const generateBCrewIdNumber = () => {
  // Format: BURA-{random 6 chars}-{timestamp}
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  const timestamp = Date.now().toString().slice(-6); // Last 6 digits of timestamp
  return `BURA-${randomPart}-${timestamp}`;
}
const origin =
  process.env.NODE_ENV === "production"
    ? "https://buracrew.com"
    : "http://localhost:8080";

// sign up for skipper
export const signUpSkipper = async (email: string, password: string, name: string, role: string, phone: string, referralCode?: string,) => {
  // validates referral code before sending the confirm sign up email
  await validateReferralCode(referralCode).catch((e) => {
    toast.error(e instanceof Error ? e.message : "Invalid referral code.");
    throw e;
  });
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name.trim(),
        role,
        phone: phone.trim(),
      },
      emailRedirectTo: `${origin}/login`,
    },
  });

  if (error) throw error;
  if (!data.user) throw new Error("No user data returned");

  // Create user profile
  const { error: profileError } = await supabaseAdmin.from("users").insert({
    id: data.user.id,
    name,
    role,
    referred_by: referralCode,
  });

  if (profileError) throw profileError;

  // Create skipper-specific profile if needed
  const skipperId = generateBCrewIdNumber();
  const { error: skipperError } = await supabaseAdmin
    .from("skipper_info")
    .insert({
      id: data.user.id,
      BURA_ID: skipperId,
      phone_number: phone.trim(),
    });

  if (skipperError) throw skipperError;
  console.log(
    `Skipper profile created successfully! Your BURA-ID is: ${skipperId}`
  );
  return skipperId;
}


// sign up for charter
export const signUpCharter = async (email: string, password: string, name: string, role: string, referralCode?: string) => {
  try {
    console.log("signing up charter")
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name.trim(),
          role,
        },
        emailRedirectTo: `${origin}/login`,
      },
    });

    if (error) throw error;
    if (!data.user) throw new Error("No user data returned");

    console.log("user created with ID:", data.user.id)
    // Create user profile
    console.log("attempting to create user profile with:", { id: data.user.id, name, role, referred_by: referralCode });

    const { error: profileError } = await supabaseAdmin.from("users").insert({
      id: data.user.id,
      name,
      role,
    });

    console.log("user profile insert completed")
    console.log("user profile insert completed, error:", profileError);
    if (profileError) {
      console.error("Profile creation error:", profileError);
      throw profileError;
    }

    console.log("profile created")
    // Create charter-specific profile if needed
    const charterId = generateBCrewIdNumber();
    console.log("attempting to create charter_info with:", { id: data.user.id, BURA_ID: charterId });

    // First test if we can access the charter_info table
    console.log("testing charter_info table access...");
    const { data: testData, error: testError } = await supabaseAdmin.from("charter_info").select("id").limit(1);
    console.log("charter_info test query result:", { testData, testError });

    // Add timeout to prevent infinite hanging
    // Use admin client for insert
    const insertPromise = supabaseAdmin
      .from("charter_info")
      .insert({
        id: data.user.id,
        BURA_ID: charterId,
        other_marinas: [],
      });
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Charter info insert timeout after 10 seconds")), 10000);
    });

    const { error: charterError } = await Promise.race([insertPromise, timeoutPromise]) as any;

    console.log("charter_info insert completed, error:", charterError)
    if (charterError) {
      console.error("Charter creation error details:", charterError);
      throw charterError;
    }

    console.log("charter created successfully")
    toast.success(
      `Charter profile created successfully! Your Bura-ID is: ${charterId}`
    );
    return charterId;
  } catch (error) {
    console.error("signUpCharter failed:", error);
    toast.error("Failed to create charter account");
    throw error;
  }
}

export const updateCharterInfo = async (id: string, info: any) => {
  const { error } = await supabaseAdmin.from("charter_info").update(info).eq("id", id);
  if (error) throw error;

  console.log("Charter info updated successfully");
}

export const updateSkipperInfo = async (id: string, info: any) => {
  const { error } = await supabaseAdmin.from("skipper_info").update(info).eq("id", id);
  if (error) throw error;

  console.log("Skipper info updated successfully");
}

export const uploadDocuments = async (documents: FileUpload[], id: string) => {
  try {
    const uploadPromises = documents.map(async ({ file, type }) => {
      const fileExt = file.name.split(".").pop();
      const fileName = `${id}/${type}.${fileExt}`;

      // First list all files in the user's directory
      const { data: existingFiles } = await supabase.storage
        .from("user-info")
        .list(id);

      if (existingFiles) {
        // Find and remove any existing files of the same type
        const filesToRemove = existingFiles
          .filter((f) => f.name.startsWith(type + "."))
          .map((f) => `${id}/${f.name}`);

        console.log(`Removing old files:`, filesToRemove);

        if (filesToRemove.length > 0) {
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
        .upload(fileName, file);

      if (uploadError) {
        throw new Error(`Failed to upload ${type}: ${uploadError.message}`);
      }

      // Invalidate cache for this specific file type
      if (type === "profile_photo") {
        urlCache.invalidate(`profile_photo_${id}`);
      }

      return { type, path: fileName };
    });

    const uploadedFiles = await Promise.all(uploadPromises);

    // Invalidate any cached URLs for this user's files
    urlCache.invalidateByPrefix(`${id}_`);
    invalidateDocumentsCache(id);

    console.log("Documents uploaded successfully");
    return { success: true, uploadedFiles };
  } catch (error) {
    console.error("Error uploading documents:", error);
    toast.error("Failed to upload documents");
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}