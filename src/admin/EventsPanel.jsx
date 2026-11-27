import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { formatShort, todayISO } from "../lib/format";
import ImageField from "./ImageField";

const EMPTY = { title: "", event_date: "", date_text: "", venue: "", description: "", poster_url: "", published: true };

function EventForm({ initial, onSaved, onCancel }) {
  const [f, setF] = useState({ ...EMPTY, ...initial });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const row = {
      title: f.title.trim(),
      event_date: f.event_date,
      date_text: f.date_text.trim() || null,
      venue: f.venue.trim() || null,
      description: f.description,
      poster_url: f.poster_url || null,
      published: f.published,
    };
    const q = f.id ? supabase.from("events").update(row).eq("id", f.id) : supabase.from("events").insert(row);
    const { error } = await q;
    setBusy(false);
    if (error) return setError("Η αποθήκευση απέτυχε: " + error.message);
    onSaved();
  }

  return (
    <form className="a-card" onSubmit={save}>
      <h2>{f.id ? "Επεξεργασία εκδήλωσης" : "Νέα εκδήλωση"}</h2>
      <ImageField label="Αφίσα" hint="JPG, PNG ή WebP έως 5 MB. Ιδανικά κάθετη." value={f.poster_url} folder="posters" onChange={(u) => setF({ ...f, poster_url: u })} />
      <label className="a-field"><span className="a-label">Τίτλος</span>
        <input value={f.title} onChange={set("title")} required />
      </label>
      <div className="a-row">
        <label className="a-field"><span className="a-label">Ημερομηνία</span>
          <input type="date" value={f.event_date} onChange={set("event_date")} required />
        </label>
        <label className="a-field"><span className="a-label">Ημερομηνία ως κείμενο (προαιρετικό)</span>
          <input value={f.date_text} onChange={set("date_text")} placeholder="π.χ. Σάββατο 14 Μαρτίου, 21:00" />
        </label>
      </div>
      <label className="a-field"><span className="a-label">Χώρος</span>
        <input value={f.venue} onChange={set("venue")} />
      </label>
      <label className="a-field"><span className="a-label">Περιγραφή</span>
        <textarea rows="9" value={f.description} onChange={set("description")} />
      </label>
      <label className="a-check">
        <input type="checkbox" checked={f.published} onChange={set("published")} /> Εμφάνιση στη σελίδα
      </label>
      {error && <p className="a-error" role="alert">{error}</p>}
      <div className="a-actions">
        <button className="a-btn" disabled={busy}>{busy ? "Αποθήκευση…" : "Αποθήκευση"}</button>
        <button type="button" className="a-btn a-btn--ghost" onClick={onCancel}>Ακύρωση</button>
      </div>
    </form>
  );
}

export default function EventsPanel() {
  const [events, setEvents] = useState(null);
  const [editing, setEditing] = useState(null); // null | {} (new) | event
  const [error, setError] = useState("");

  async function load() {
    const { data, error } = await supabase.from("events").select("*").order("event_date", { ascending: false });
    if (error) setError(error.message);
    else setEvents(data);
  }
  useEffect(() => { load(); }, []);

  async function remove(ev) {
    if (!window.confirm(`Διαγραφή της εκδήλωσης «${ev.title}»; Θα διαγραφούν και τα κουμπιά της.`)) return;
    const { error } = await supabase.from("events").delete().eq("id", ev.id);
    if (error) setError(error.message);
    else load();
  }

  if (editing) {
    return <EventForm initial={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />;
  }

  const today = todayISO();
  return (
    <div>
      <div className="a-head">
        <h2>Εκδηλώσεις</h2>
        <button className="a-btn" onClick={() => setEditing({})}>Νέα εκδήλωση</button>
      </div>
      <p className="a-hint">
        Η σελίδα δείχνει ως κύρια την πρώτη επερχόμενη εκδήλωση. Όταν περάσει, ή όταν προσθέσετε νεότερη, πηγαίνει μόνη της στο αρχείο.
      </p>
      {error && <p className="a-error" role="alert">{error}</p>}
      {!events ? <p>Φόρτωση…</p> : events.length === 0 ? <p>Δεν υπάρχουν εκδηλώσεις ακόμα. Πατήστε «Νέα εκδήλωση».</p> : (
        <ul className="a-list">
          {events.map((ev) => (
            <li key={ev.id} className="a-card a-item">
              {ev.poster_url ? <img src={ev.poster_url} alt="" /> : <div className="a-image__empty" />}
              <div>
                <strong>{ev.title}</strong>
                <div className="a-hint">
                  {formatShort(ev.event_date)} · {ev.event_date >= today ? "Επερχόμενη" : "Αρχείο"}
                  {!ev.published && " · Κρυφή"}
                </div>
              </div>
              <div className="a-actions">
                <button className="a-btn a-btn--ghost" onClick={() => setEditing(ev)}>Επεξεργασία</button>
                <button className="a-link a-link--danger" onClick={() => remove(ev)}>Διαγραφή</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
