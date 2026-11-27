import { safeUrl } from "../lib/format";

// Buttons and sponsors the client adds in /admin.
export default function LinkGroup({ links }) {
  const buttons = links.filter((l) => l.kind !== "sponsor");
  const sponsors = links.filter((l) => l.kind === "sponsor");
  if (!buttons.length && !sponsors.length) return null;

  return (
    <div className="links">
      {buttons.length > 0 && (
        <div className="links__buttons">
          {buttons.map((l) => (
            <a key={l.id} className="btn" href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </div>
      )}
      {sponsors.length > 0 && (
        <div className="sponsors">
          <h3 className="sponsors__title">Χορηγοί</h3>
          <div className="sponsors__list">
            {sponsors.map((l) => (
              <a key={l.id} className="sponsor" href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer">
                {l.logo_url ? <img src={l.logo_url} alt={l.label} /> : <span>{l.label}</span>}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
