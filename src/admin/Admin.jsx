import { useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "../lib/supabase";
import "./admin.css";
import EventsPanel from "./EventsPanel";
import LinksPanel from "./LinksPanel";
import SettingsPanel from "./SettingsPanel";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError("Λάθος email ή κωδικός.");
    setBusy(false);
  }

  return (
    <form className="a-card a-login" onSubmit={submit}>
      <h1>Διαχείριση</h1>
      <label>Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
      </label>
      <label>Κωδικός
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
      </label>
      {error && <p className="a-error" role="alert">{error}</p>}
      <button className="a-btn" disabled={busy}>{busy ? "Σύνδεση…" : "Σύνδεση"}</button>
    </form>
  );
}

const TABS = [
  ["events", "Εκδηλώσεις"],
  ["links", "Κουμπιά & χορηγοί"],
  ["settings", "Ρυθμίσεις"],
];

export default function Admin() {
  const [session, setSession] = useState(undefined);
  const [tab, setTab] = useState("events");

  useEffect(() => {
    if (!supabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabaseConfigured) {
    return (
      <div className="admin">
        <div className="a-card">
          <h1>Διαχείριση</h1>
          <p>
            Το Supabase δεν έχει ρυθμιστεί ακόμα. Συμπληρώστε τα <code>VITE_SUPABASE_URL</code> και{" "}
            <code>VITE_SUPABASE_ANON_KEY</code> (βλ. README) και φορτώστε ξανά τη σελίδα.
          </p>
        </div>
      </div>
    );
  }
  if (session === undefined) return <p className="state">Φόρτωση…</p>;

  const isAdmin = session?.user?.app_metadata?.role === "admin";

  return (
    <div className="admin">
      {!session ? (
        <Login />
      ) : !isAdmin ? (
        <div className="a-card">
          <h1>Δεν έχετε πρόσβαση</h1>
          <p>Ο λογαριασμός {session.user.email} δεν είναι διαχειριστής. Αν μόλις ορίστηκε, αποσυνδεθείτε και συνδεθείτε ξανά.</p>
          <button className="a-btn" onClick={() => supabase.auth.signOut()}>Αποσύνδεση</button>
        </div>
      ) : (
        <>
          <header className="a-bar">
            <strong>Διαχείριση</strong>
            <nav>
              {TABS.map(([id, label]) => (
                <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>
              ))}
            </nav>
            <span className="a-bar__end">
              <a href="/" target="_blank" rel="noopener noreferrer">Προβολή σελίδας</a>
              <button onClick={() => supabase.auth.signOut()}>Αποσύνδεση</button>
            </span>
          </header>
          <div className="a-main">
            {tab === "events" && <EventsPanel />}
            {tab === "links" && <LinksPanel />}
            {tab === "settings" && <SettingsPanel />}
          </div>
        </>
      )}
    </div>
  );
}
