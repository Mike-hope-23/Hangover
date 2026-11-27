import { useState } from "react";
import { LEGAL } from "../legal";
import { safeUrl } from "../lib/format";

function LegalDialog({ doc, onClose }) {
  return (
    <dialog
      className="legal"
      ref={(el) => el && !el.open && el.showModal()}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="legal__box">
        <div className="legal__head">
          <h2>{doc.title}</h2>
          <button className="x" onClick={onClose} aria-label="Κλείσιμο">×</button>
        </div>
        {doc.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </dialog>
  );
}

export default function Footer({ settings }) {
  const [doc, setDoc] = useState(null);
  // In dev, show the mock banner until a real one is uploaded in /admin, so the layout can be judged.
  // Production builds never show the placeholder.
  const bannerSrc = settings.banner_url || (import.meta.env.DEV ? "/mock/banner.svg" : "");
  const banner = bannerSrc ? <img src={bannerSrc} alt="Χορηγοί και συνεργάτες" /> : null;

  return (
    <footer className="footer">
      {banner && (
        <div className="footer__banner">
          {settings.banner_link ? (
            <a href={safeUrl(settings.banner_link)} target="_blank" rel="noopener noreferrer">
              {banner}
            </a>
          ) : (
            banner
          )}
        </div>
      )}
      <div className="footer__legal">
        <div>
          <p className="footer__company">{LEGAL.company}</p>
          <ul className="footer__details">
            {LEGAL.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <ul className="footer__docs">
          {LEGAL.docs.map((d) => (
            <li key={d.id}>
              <button onClick={() => setDoc(d)}>{d.title}</button>
            </li>
          ))}
        </ul>
        <p className="footer__copy">© {new Date().getFullYear()} {LEGAL.company}. Με επιφύλαξη παντός δικαιώματος.</p>
      </div>
      {doc && <LegalDialog doc={doc} onClose={() => setDoc(null)} />}
    </footer>
  );
}
