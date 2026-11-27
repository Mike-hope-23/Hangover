import { useEffect, useState } from "react";
import { loadSite } from "./lib/data";
import { pickEvents } from "./lib/events";
import Header from "./components/Header";
import Hero from "./components/Hero";
import InstagramFeed from "./components/InstagramFeed";
import Timeline from "./components/Timeline";
import Footer from "./components/Footer";

export default function App() {
  const [site, setSite] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadSite()
      .then(setSite)
      .catch((e) => {
        console.error(e);
        setFailed(true);
      });
  }, []);

  useEffect(() => {
    if (site?.settings?.brand_name) document.title = site.settings.brand_name;
  }, [site]);

  if (failed) {
    return (
      <p className="state">
        Δεν μπορέσαμε να φορτώσουμε τη σελίδα. Δοκιμάστε ξανά σε λίγο.
      </p>
    );
  }
  if (!site) return <p className="state">Φόρτωση…</p>;

  const { events, links, settings } = site;
  const { featured, featuredIsUpcoming, timeline } = pickEvents(events);
  // Links saved with no event ("Στην κύρια εκδήλωση") belong to whichever event is featured.
  const linksOf = (id) =>
    links
      .filter((l) => l.event_id === id || (!l.event_id && id === featured?.id))
      .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <>
      <Header brand={settings.brand_name} hasTimeline={timeline.length > 0} />
      <main id="top">
        {featured ? (
          <Hero event={featured} isUpcoming={featuredIsUpcoming} links={linksOf(featured.id)} />
        ) : (
          <section className="hero hero--empty">
            <h1>Η επόμενη εκδήλωση ανακοινώνεται σύντομα.</h1>
          </section>
        )}
        <InstagramFeed profileUrl={settings.instagram_url} />
        {timeline.length > 0 && <Timeline events={timeline} linksOf={linksOf} />}
      </main>
      <Footer settings={settings} />
    </>
  );
}
