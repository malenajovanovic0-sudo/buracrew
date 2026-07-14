import { supabase } from "@/integrations/supabase/client";

export const getProfilePhotoUrl = async (fileName: string | null) => {
  if (!fileName) {
    return null;
  }

  try {
    // List buckets to debug
    const { data: buckets, error: bucketsError } =
      await supabase.storage.listBuckets();

    if (bucketsError) {
      console.error("Error listing buckets:", bucketsError);
    }

    // Get a signed URL that expires in 1 hour
    const { data, error } = await supabase.storage
      .from("profile-photos")
      .createSignedUrl(fileName, 3600); // 3600 seconds = 1 hour

    if (error) {
      console.error("Error getting signed URL:", error);
      return null;
    }

    if (!data?.signedUrl) {
      console.error("No signed URL returned for file:", fileName);
      return null;
    }

    return data.signedUrl;
  } catch (error) {
    console.error("Error getting profile photo URL:", error);
    return null;
  }
};
