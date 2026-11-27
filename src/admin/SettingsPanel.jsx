import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ImageField from "./ImageField";
import { normalizeUrl } from "./upload";

export default function SettingsPanel() {
  const [f, setF] = useState(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle().then(({ data, error }) => {
      if (error) setError(error.message);
      else setF({ brand_name: "", instagram_url: "", banner_url: "", banner_link: "", ...(data || {}) });
    });
  }, []);

  if (!f) return error ? <p className="a-error">{error}</p> : <p>Φόρτωση…</p>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setError(""); setMsg("");
    let ig, bl;
    try { ig = normalizeUrl(f.instagram_url); bl = normalizeUrl(f.banner_link); } catch (err) { return setError(err.message); }
    setBusy(true);
    const { error } = await supabase.from("site_settings").upsert({
      id: 1,
      brand_name: f.brand_name.trim() || null,
      instagram_url: ig || null,
      banner_url: f.banner_url || null,
      banner_link: bl || null,
    });
    setBusy(false);
    if (error) setError("Η αποθήκευση απέτυχε: " + error.message);
    else setMsg("Αποθηκεύτηκε.");
  }

  return (
    <form className="a-card" onSubmit={save}>
      <h2>Ρυθμίσεις σελίδας</h2>
      <label className="a-field"><span className="a-label">Όνομα διοργανωτή</span>
        <input value={f.brand_name || ""} onChange={set("brand_name")} />
      </label>
      <label className="a-field"><span className="a-label">Σύνδεσμος προφίλ Instagram</span>
        <input value={f.instagram_url || ""} onChange={set("instagram_url")} placeholder="https://www.instagram.com/…" inputMode="url" />
      </label>
      <ImageField
        label="Banner στο κάτω μέρος"
        hint="Εικόνα ή βίντεο, προτεινόμενο μέγεθος 1920×300 px. Βίντεο: MP4, χωρίς ήχο (δεν ακούγεται), έως 15 MB, ιδανικά κάτω από 4 MB και 10–15 δευτερόλεπτα. Παίζει σε επανάληψη."
        value={f.banner_url || ""}
        folder="banner"
        allowVideo
        onChange={(u) => setF({ ...f, banner_url: u })}
      />
      <label className="a-field"><span className="a-label">Σύνδεσμος banner (προαιρετικό)</span>
        <input value={f.banner_link || ""} onChange={set("banner_link")} inputMode="url" />
      </label>
      {error && <p className="a-error" role="alert">{error}</p>}
      {msg && <p className="a-ok" role="status">{msg}</p>}
      <div className="a-actions"><button className="a-btn" disabled={busy}>{busy ? "Αποθήκευση…" : "Αποθήκευση"}</button></div>
    </form>
  );
}
