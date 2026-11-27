import { useDominantColor } from "../lib/color";
import { formatLong } from "../lib/format";
import LinkGroup from "./LinkGroup";

export default function Hero({ event, isUpcoming, links }) {
  // The page glows in the colours of whatever poster the client uploads.
  const glow = useDominantColor(event.poster_url);

  return (
    <section id="event" className="hero" style={glow ? { "--glow": glow } : undefined}>
      <div className="hero__bleed" aria-hidden="true" />
      <div className="hero__inner">
        <figure className="poster">
          {event.poster_url ? (
            <span className="poster__frame">
              <img src={event.poster_url} alt={`Αφίσα: ${event.title}`} />
            </span>
          ) : (
            <span className="poster__empty">Η αφίσα θα εμφανιστεί εδώ</span>
          )}
        </figure>

        <div className="placard">
          <h1>{event.title}</h1>
          <p className="placard__date">{event.date_text || formatLong(event.event_date)}</p>
          {event.venue && <p className="placard__venue">{event.venue}</p>}
          {!isUpcoming && (
            <p className="placard__status">
              Η εκδήλωση έχει ολοκληρωθεί. Η επόμενη ανακοινώνεται σύντομα.
            </p>
          )}
          {event.description && <div className="prose">{event.description}</div>}
          <LinkGroup links={links} />
        </div>
      </div>
    </section>
  );
}
