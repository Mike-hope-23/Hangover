import { useState } from "react";
import { uploadImage } from "./upload";

export default function ImageField({ label, value, folder, onChange, hint }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await uploadImage(file, folder));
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
        {value ? <img src={value} alt="" /> : <div className="a-image__empty">Καμία εικόνα</div>}
        <div>
          <label className="a-btn a-btn--ghost">
            {busy ? "Μεταφόρτωση…" : value ? "Αλλαγή εικόνας" : "Επιλογή εικόνας"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} disabled={busy} hidden />
          </label>
          {value && <button type="button" className="a-link" onClick={() => onChange("")}>Αφαίρεση</button>}
        </div>
      </div>
      {error && <p className="a-error" role="alert">{error}</p>}
    </div>
  );
}
