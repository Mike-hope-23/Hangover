import { supabase, ASSETS_BUCKET } from "../lib/supabase";

const IMAGES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const VIDEOS = { "video/mp4": "mp4", "video/webm": "webm" };
const MAX_IMAGE_IN = 25 * 1024 * 1024; // phone photos are fine: they get shrunk before upload
const MAX_VIDEO = 15 * 1024 * 1024; // keep in sync with file_size_limit in supabase/schema.sql

// Longest side after shrinking. The banner is shown up to 1920 px wide; everything else
// (posters, sponsor logos) never displays bigger than ~1000 px, so 1600 leaves room for sharp screens.
const MAX_SIDE = { banner: 1920 };
const DEFAULT_MAX_SIDE = 1600;
const QUALITY = 0.82;

export const isVideoUrl = (url) => /\.(mp4|webm)(\?|#|$)/i.test(url || "");

const toBlob = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));

// Shrinks an image in the browser and re-encodes it as WebP (keeps transparency for logos).
// Every visitor downloads these files from Supabase, so a 5 MB poster becoming ~300 KB
// is the single biggest saving on bandwidth. Falls back to the original file when the
// browser can't do it or the result isn't actually smaller.
async function shrinkImage(file, maxSide) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return { blob: file, type: file.type };
  }

  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  // Older Safari can't encode WebP and silently returns PNG: then use JPEG for photos,
  // and keep PNG logos as they are (JPEG would lose their transparency).
  let blob = await toBlob(canvas, "image/webp");
  if (!blob || blob.type !== "image/webp") {
    blob = file.type === "image/png" ? null : await toBlob(canvas, "image/jpeg");
  }
  if (!blob || blob.size >= file.size) return { blob: file, type: file.type };
  return { blob, type: blob.type };
}

// Uploads an image (or, with allowVideo, an MP4/WebM video) to the public "assets" bucket
// and returns its public URL.
export async function uploadImage(file, folder, { allowVideo = false } = {}) {
  const isVideo = allowVideo && file.type in VIDEOS;
  if (!isVideo && !(file.type in IMAGES)) {
    throw new Error(allowVideo ? "Επιτρέπονται εικόνες JPG, PNG, WebP ή βίντεο MP4, WebM." : "Επιτρέπονται μόνο εικόνες JPG, PNG ή WebP.");
  }
  if (isVideo && file.size > MAX_VIDEO) throw new Error("Το βίντεο ξεπερνά τα 15 MB. Συμπιέστε το και δοκιμάστε ξανά.");
  if (!isVideo && file.size > MAX_IMAGE_IN) throw new Error("Η εικόνα ξεπερνά τα 25 MB. Μικρύνετέ την και δοκιμάστε ξανά.");

  const { blob, type } = isVideo
    ? { blob: file, type: file.type }
    : await shrinkImage(file, MAX_SIDE[folder] || DEFAULT_MAX_SIDE);
  const ext = isVideo ? VIDEOS[type] : IMAGES[type];

  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from(ASSETS_BUCKET)
    .upload(path, blob, { cacheControl: "31536000", contentType: type });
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
