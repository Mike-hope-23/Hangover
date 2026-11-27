import { todayISO } from "./format";

/**
 * Decides what the page shows:
 *  - featured: the next upcoming event (earliest date from today on).
 *    If nothing is upcoming, the most recent past event stays featured.
 *  - timeline: every other published event, newest first.
 * So when the client adds a new event, the old one moves to the timeline by itself.
 */
export function pickEvents(events) {
  const today = todayISO();
  const byDateAsc = (a, b) => a.event_date.localeCompare(b.event_date);
  const byDateDesc = (a, b) => b.event_date.localeCompare(a.event_date);

  const upcoming = events.filter((e) => e.event_date >= today).sort(byDateAsc);
  const past = events.filter((e) => e.event_date < today).sort(byDateDesc);

  const featured = upcoming[0] ?? past[0] ?? null;
  const timeline = events.filter((e) => e !== featured).sort(byDateDesc);

  return {
    featured,
    featuredIsUpcoming: featured ? featured.event_date >= today : false,
    timeline,
    today,
  };
}
