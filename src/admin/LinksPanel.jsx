import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ImageField from "./ImageField";
import { normalizeUrl } from "./upload";

const EMPTY = { label: "", url: "", kind: "link", logo_url: "", event_id: "", visible: true, sort_order: 0 };

function LinkForm({ initial, events, onSaved, onCancel }) {
  const [f, setF] = useState({ ...EMPTY, ...initial, event_id: initial.event_id || "", logo_url: initial.logo_url || "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function save(e) {
    e.preventDefault();
    setError("");
    let url;
    try { url = normalizeUrl(f.url); } catch (err) { return setError(err.message); }
    setBusy(true);
    const row = {
      label: f.label.trim(),
      url,
      kind: f.kind,
      logo_url: f.kind === "sponsor" ? f.logo_url || null : null,
      event_id: f.event_id || null,
      visible: f.visible,
      sort_order: Number(f.sort_order) || 0,
    };
    const q = f.id ? supabase.from("links").update(row).eq("id", f.id) : supabase.from("links").insert(row);
    const { error } = await q;
    setBusy(false);
    if (error) return setError("Η αποθήκευση απέτυχε: " + error.message);
    onSaved();
  }

  return (
    <form className="a-card" onSubmit={save}>
      <h2>{f.id ? "Επεξεργασία" : "Νέο κουμπί ή χορηγός"}</h2>
      <label className="a-field"><span className="a-label">Τύπος</span>
        <select value={f.kind} onChange={set("kind")}>
          <option value="link">Κουμπί (π.χ. Εισιτήρια, Facebook event)</option>
          <option value="sponsor">Χορηγός (λογότυπο ή όνομα)</option>
        </select>
      </label>
      <label className="a-field"><span className="a-label">Κείμενο</span>
        <input value={f.label} onChange={set("label")} required placeholder={f.kind === "sponsor" ? "Όνομα χορηγού" : "π.χ. Εισιτήρια"} />
      </label>
      <label className="a-field"><span className="a-label">Σύνδεσμος</span>
        <input value={f.url} onChange={set("url")} required placeholder="https://…" inputMode="url" />
      </label>
      {f.kind === "sponsor" && (
        <ImageField label="Λογότυπο (προαιρετικό)" hint="Χωρίς λογότυπο εμφανίζεται το όνομα." value={f.logo_url} folder="sponsors" onChange={(u) => setF({ ...f, logo_url: u })} />
      )}
      <label className="a-field"><span className="a-label">Πού εμφανίζεται</span>
        <select value={f.event_id} onChange={set("event_id")}>
          <option value="">Στην κύρια εκδήλωση (όποια είναι τρέχουσα)</option>
          {events.map((ev) => <option key={ev.id} value={ev.id}>Μόνο στην εκδήλωση: {ev.title}</option>)}
        </select>
      </label>
      <div className="a-row">
        <label className="a-field"><span className="a-label">Σειρά (μικρότερο = πρώτο)</span>
          <input type="number" value={f.sort_order} onChange={set("sort_order")} />
        </label>
        <label className="a-check"><input type="checkbox" checked={f.visible} onChange={set("visible")} /> Εμφάνιση στη σελίδα</label>
      </div>
      {error && <p className="a-error" role="alert">{error}</p>}
      <div className="a-actions">
        <button className="a-btn" disabled={busy}>{busy ? "Αποθήκευση…" : "Αποθήκευση"}</button>
        <button type="button" className="a-btn a-btn--ghost" onClick={onCancel}>Ακύρωση</button>
      </div>
    </form>
  );
}

export default function LinksPanel() {
  const [links, setLinks] = useState(null);
  const [events, setEvents] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const [l, e] = await Promise.all([
      supabase.from("links").select("*").order("sort_order"),
      supabase.from("events").select("id,title,event_date").order("event_date", { ascending: false }),
    ]);
    if (l.error || e.error) setError((l.error || e.error).message);
    else { setLinks(l.data); setEvents(e.data); }
  }
  useEffect(() => { load(); }, []);

  async function remove(l) {
    if (!window.confirm(`Διαγραφή του «${l.label}»;`)) return;
    const { error } = await supabase.from("links").delete().eq("id", l.id);
    if (error) setError(error.message); else load();
  }

  if (editing) {
    return <LinkForm initial={editing} events={events} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />;
  }
  const titleOf = (id) => events.find((e) => e.id === id)?.title;

  return (
    <div>
      <div className="a-head">
        <h2>Κουμπιά & χορηγοί</h2>
        <button className="a-btn" onClick={() => setEditing({})}>Προσθήκη</button>
      </div>
      <p className="a-hint">Προσθέστε όσα κουμπιά ή χορηγούς θέλετε. Εμφανίζονται κάτω από την περιγραφή της εκδήλωσης.</p>
      {error && <p className="a-error" role="alert">{error}</p>}
      {!links ? <p>Φόρτωση…</p> : links.length === 0 ? <p>Δεν υπάρχουν ακόμα. Πατήστε «Προσθήκη».</p> : (
        <ul className="a-list">
          {links.map((l) => (
            <li key={l.id} className="a-card a-item a-item--links">
              <div>
                <strong>{l.label}</strong>
                <div className="a-hint">
                  {l.kind === "sponsor" ? "Χορηγός" : "Κουμπί"} · {l.event_id ? titleOf(l.event_id) || "Εκδήλωση" : "Κύρια εκδήλωση"}
                  {!l.visible && " · Κρυφό"}
                </div>
                <div className="a-hint a-url">{l.url}</div>
              </div>
              <div className="a-actions">
                <button className="a-btn a-btn--ghost" onClick={() => setEditing(l)}>Επεξεργασία</button>
                <button className="a-link a-link--danger" onClick={() => remove(l)}>Διαγραφή</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
