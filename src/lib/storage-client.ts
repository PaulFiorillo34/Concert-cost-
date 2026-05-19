import { createClient } from "@/lib/supabase/client";
import type { MediaType } from "@/types/memory";

export const STORAGE_BUCKET = "concert-media";

export function detectMediaType(file: File): MediaType {
  if (file.type.startsWith("video/")) return "video";
  if (file.type === "application/pdf") return "ticket";
  return "photo";
}

export function buildStoragePath(
  userId: string,
  memoryId: string,
  fileId: string,
  fileName: string,
): string {
  const ext = fileName.includes(".")
    ? fileName.slice(fileName.lastIndexOf("."))
    : "";
  return `${userId}/${memoryId}/${fileId}${ext}`;
}

export async function getSignedUrl(storagePath: string): Promise<string | null> {
  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(storagePath, 3600);
  if (error) return null;
  return data.signedUrl;
}

export async function uploadMediaFile(
  file: File,
  memoryId: string,
  concertId: string,
  onProgress?: (pct: number) => void,
): Promise<{ error: string | null }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not logged in" };

  const fileId = crypto.randomUUID();
  const storagePath = buildStoragePath(user.id, memoryId, fileId, file.name);
  const mediaType = detectMediaType(file);

  onProgress?.(10);

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file, { upsert: false });

  if (uploadError) return { error: uploadError.message };

  onProgress?.(80);

  const { error: dbError } = await supabase.from("media_uploads").insert({
    memory_id: memoryId,
    concert_id: concertId,
    storage_path: storagePath,
    media_type: mediaType,
    mime_type: file.type || "application/octet-stream",
    file_name: file.name,
    file_size_bytes: file.size,
  });

  if (dbError) {
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    return { error: dbError.message };
  }

  onProgress?.(100);
  return { error: null };
}

export async function deleteMediaFile(
  mediaId: string,
  storagePath: string,
): Promise<{ error: string | null }> {
  const supabase = createClient();
  const { error: storageError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([storagePath]);
  if (storageError) return { error: storageError.message };

  const { error: dbError } = await supabase
    .from("media_uploads")
    .delete()
    .eq("id", mediaId);

  return { error: dbError?.message ?? null };
}
