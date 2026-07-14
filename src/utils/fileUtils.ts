import { supabase } from "@/integrations/supabase/client";

export const BUCKET = "user-info" as const;

export type FileKey =
  | "profile_photo"
  | "license"
  | "logbook"
  | "testimonial"
  | "proof_of_id"
  | "proof_of_id_back"
  | "insurance"
  | "other";

export type UserFile = {
  type: FileKey;
  name: string;
  path: string;
  url?: string;
};

export const guessType = (name: string): FileKey => {
  if (name.startsWith("profile_photo.")) return "profile_photo";
  if (name.startsWith("proof_of_id.")) return "proof_of_id";
  if (name.startsWith("proof_of_id_back.")) return "proof_of_id_back";
  if (name.startsWith("license.")) return "license";
  if (name.startsWith("logbook.")) return "logbook";
  if (name.startsWith("testimonial.")) return "testimonial";
  if (name.startsWith("insurance.")) return "insurance";
  return "other";
};

// List files for a user
export async function listUserFiles(userId: string): Promise<UserFile[]> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list(userId, { limit: 100 });

  if (error) throw error;

  return (data ?? []).map((f) => ({
    type: guessType(f.name),
    name: f.name,
    path: `${userId}/${f.name}`,
  }));
}


const signedFiles: Partial<Record<FileKey, boolean>> = {
  proof_of_id: true,
  proof_of_id_back: true,
  license: true,
  logbook: true,
  testimonial: true,
  insurance: true,
  profile_photo: true,
  other: true
};

// Get a display URL (signed for private, public otherwise)
export async function getDisplayUrl(file: UserFile, seconds = 300): Promise<string> {
  if (signedFiles[file.type]) {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(file.path, seconds);
    if (error || !data?.signedUrl) throw error ?? new Error("Failed to sign URL");
    return data.signedUrl;
  }
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(file.path);
  return data.publicUrl;
}

// list + attach display URLs
export async function listUserFilesWithUrls(userId: string): Promise<UserFile[]> {
  const files = await listUserFiles(userId);
  const withUrls = await Promise.all(
    files.map(async (f) => {
      try {
        const url = await getDisplayUrl(f);
        return { ...f, url };
      } catch {
        return f;
      }
    })
  );
  return withUrls;
}

// Small helpers for consumers
export function hasFileType(files: UserFile[], type: FileKey) {
  return files.some((f) => f.type === type);
}

export function getFileByType(files: UserFile[], type: FileKey) {
  return files.find((f) => f.type === type);
}
