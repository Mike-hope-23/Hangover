import { useState } from "react";
import { uploadImage, isVideoUrl } from "./upload";

export default function ImageField({ label, value, folder, onChange, hint, allowVideo = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await uploadImage(file, folder, { allowVideo }));
    } catch (err) {
      setError(err.message || "Η μεταφόρτωση απέτυχε.");
    }
    setBusy(false);
  }

  return (
    <div className="a-field">
      <span className="a-label">{label}</span>
      {hint && <span className="a-hint">{hint}</span>}
      <div className="a-image">
        {!value ? (
          <div className="a-image__empty">{allowVideo ? "Κανένα αρχείο" : "Καμία εικόνα"}</div>
        ) : isVideoUrl(value) ? (
          <video src={value} muted loop autoPlay playsInline />
        ) : (
          <img src={value} alt="" />
        )}
        <div>
          <label className="a-btn a-btn--ghost">
            {busy ? "Μεταφόρτωση…" : value ? (allowVideo ? "Αλλαγή αρχείου" : "Αλλαγή εικόνας") : allowVideo ? "Επιλογή εικόνας ή βίντεο" : "Επιλογή εικόνας"}
            <input
              type="file"
              accept={"image/jpeg,image/png,image/webp" + (allowVideo ? ",video/mp4,video/webm" : "")}
              onChange={pick}
              disabled={busy}
              hidden
            />
          </label>
          {value && <button type="button" className="a-link" onClick={() => onChange("")}>Αφαίρεση</button>}
        </div>
      </div>
      {error && <p className="a-error" role="alert">{error}</p>}
    </div>
  );
}
