import { supabase, ASSETS_BUCKET } from "../lib/supabase";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX = 5 * 1024 * 1024;

// Uploads an image to the public "assets" bucket and returns its public URL.
export async function uploadImage(file, folder) {
  if (!ALLOWED.includes(file.type)) throw new Error("Επιτρέπονται μόνο εικόνες JPG, PNG ή WebP.");
  if (file.size > MAX) throw new Error("Η εικόνα ξεπερνά τα 5 MB. Μικρύνετέ την και δοκιμάστε ξανά.");
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(ASSETS_BUCKET).upload(path, file, { cacheControl: "31536000" });
  if (error) throw error;
  return supabase.storage.from(ASSETS_BUCKET).getPublicUrl(path).data.publicUrl;
}

// Adds https:// when the client types "example.com". Rejects everything else.
export function normalizeUrl(input) {
  const v = (input || "").trim();
  if (!v) return "";
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) throw new Error("Μη έγκυρος σύνδεσμος.");
  return "https://" + v;
}
