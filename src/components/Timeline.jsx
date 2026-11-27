import { useRef, useState } from "react";
import { formatShort, yearOf, todayISO } from "../lib/format";
import LinkGroup from "./LinkGroup";

function Lightbox({ item, onClose }) {
  // Native <dialog>: Esc closes it and focus returns to the page.
  return (
    <dialog
      className="lightbox"
      ref={(el) => el && !el.open && el.showModal()}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button className="lightbox__close" onClick={onClose} aria-label="Κλείσιμο">×</button>
      <img src={item.poster_url} alt={`Αφίσα: ${item.title}`} />
    </dialog>
  );
}

function Entry({ event, side, links, onOpen }) {
  const [open, setOpen] = useState(false);
  const isUpcoming = event.event_date >= todayISO();
  const long = (event.description || "").length > 160;

  return (
    <li className="tl-item" data-side={side}>
      <article className="tl-card">
        {event.poster_url ? (
          <button className="tl-thumb" onClick={() => onOpen(event)} aria-label={`Μεγέθυνση αφίσας: ${event.title}`}>
            <img src={event.poster_url} alt="" loading="lazy" />
          </button>
        ) : (
          <div className="tl-thumb tl-thumb--empty" aria-hidden="true" />
        )}
        <div className="tl-body">
          <p className="tl-date">
            {event.date_text || formatShort(event.event_date)}
            {isUpcoming && <span className="tl-soon">Έρχεται</span>}
          </p>
          <h3>{event.title}</h3>
          {event.venue && <p className="tl-venue">{event.venue}</p>}
          {event.description && (
            <>
              <div className={"prose prose--small" + (open ? "" : " prose--clamp")}>{event.description}</div>
              {long && (
                <button className="textlink textlink--button" onClick={() => setOpen(!open)} aria-expanded={open}>
                  {open ? "Λιγότερα" : "Διαβάστε περισσότερα"}
                </button>
              )}
            </>
          )}
          <LinkGroup links={links} />
        </div>
      </article>
    </li>
  );
}

export default function Timeline({ events, linksOf }) {
  const [lightbox, setLightbox] = useState(null);
  const lastFocus = useRef(null);

  // Flat list with a year marker whenever the year changes; cards alternate sides.
  const nodes = [];
  let lastYear = null;
  let side = 0;
  events.forEach((e) => {
    const y = yearOf(e.event_date);
    if (y !== lastYear) {
      nodes.push({ type: "year", year: y });
      lastYear = y;
    }
    nodes.push({ type: "event", event: e, side: side++ % 2 === 0 ? "left" : "right" });
  });

  return (
    <section id="archive" className="section">
      <div className="section__head">
        <h2>Προηγούμενες εκδηλώσεις</h2>
      </div>
      <ol className="timeline">
        {nodes.map((n) =>
          n.type === "year" ? (
            <li key={"y" + n.year} className="tl-year" aria-label={"Έτος " + n.year}>
              <span>{n.year}</span>
            </li>
          ) : (
            <Entry
              key={n.event.id}
              event={n.event}
              side={n.side}
              links={linksOf(n.event.id)}
              onOpen={(ev) => {
                lastFocus.current = document.activeElement;
                setLightbox(ev);
              }}
            />
          )
        )}
      </ol>
      {lightbox && (
        <Lightbox
          item={lightbox}
          onClose={() => {
            setLightbox(null);
            lastFocus.current?.focus?.();
          }}
        />
      )}
    </section>
  );
}
