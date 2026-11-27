const long = new Intl.DateTimeFormat("el-GR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const short = new Intl.DateTimeFormat("el-GR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

// Dates are stored as "YYYY-MM-DD". Noon avoids timezone shifts.
const toDate = (iso) => new Date(iso + "T12:00:00");

export const formatLong = (iso) => {
  const s = long.format(toDate(iso));
  return s.charAt(0).toUpperCase() + s.slice(1);
};
export const formatShort = (iso) => short.format(toDate(iso));
export const yearOf = (iso) => iso.slice(0, 4);

export function todayISO() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Only allow safe link targets (blocks javascript: and similar).
export function safeUrl(u) {
  return /^(https?:\/\/|mailto:|tel:)/i.test(u || "") ? u : "#";
}

// "https://instagram.com/foo/" -> "foo"
export function instagramHandle(url) {
  try {
    const seg = new URL(url).pathname.split("/").filter(Boolean)[0];
    return seg ? seg.replace(/^@/, "") : "";
  } catch {
    return "";
  }
}
