import type { SupabaseClient } from "@supabase/supabase-js";
import { compressImage } from "./image-utils";

export const BUCKET = "product-images";

/** Redimensionne puis envoie une photo dans Supabase Storage ; renvoie son URL publique. */
export async function uploadImage(supabase: SupabaseClient, file: File, folder: string, max = 1600): Promise<string> {
  const blob = await compressImage(file, max);
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || "image/jpeg", cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
