import { useEffect, useState } from "react";
import { instagramHandle, safeUrl } from "../lib/format";

// Shown until the Instagram token is configured (or if Instagram is unreachable).
const DEMO = Array.from({ length: 9 }, (_, i) => ({
  id: "demo" + i,
  caption: "Δείγμα ανάρτησης. Εδώ θα εμφανίζονται οι πιο πρόσφατες φωτογραφίες από το Instagram.",
  permalink: "",
  demo: true,
  hue: [14, 205, 44, 160, 280, 340, 28, 190, 120][i],
}));

export default function InstagramFeed({ profileUrl }) {
  const [posts, setPosts] = useState(null);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/.netlify/functions/instagram")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("instagram " + r.status))))
      .then((d) => {
        if (!alive) return;
        if (d.configured && d.posts?.length) setPosts(d.posts);
        else {
          setPosts(DEMO);
          setDemo(true);
        }
      })
      .catch(() => {
        if (!alive) return;
        setPosts(DEMO);
        setDemo(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const handle = instagramHandle(profileUrl);

  return (
    <section id="instagram" className="section">
      <div className="section__head">
        <h2>Από το Instagram</h2>
        {profileUrl && (
          <a className="textlink" href={safeUrl(profileUrl)} target="_blank" rel="noopener noreferrer">
            {handle ? `Ακολουθήστε το @${handle}` : "Ανοίξτε το προφίλ"}
          </a>
        )}
      </div>

      {!posts ? (
        <p className="state state--inline">Φόρτωση…</p>
      ) : (
        <ul className="ig" aria-label="Πρόσφατες αναρτήσεις Instagram">
          {posts.map((p) => (
            <li key={p.id}>
              {p.demo ? (
                <div className="ig__tile ig__tile--demo">
                  <div className="ig__ph" style={{ background: `linear-gradient(135deg, hsl(${p.hue} 70% 62%), hsl(${(p.hue + 40) % 360} 60% 38%))` }} />
                </div>
              ) : (
                <a className="ig__tile" href={safeUrl(p.permalink)} target="_blank" rel="noopener noreferrer">
                  <img src={p.image} alt={p.caption ? p.caption.slice(0, 100) : "Ανάρτηση Instagram"} loading="lazy" />
                  {p.caption && <span className="ig__cap">{p.caption}</span>}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      {demo && import.meta.env.DEV && (
        <p className="devnote">Δείγμα: προσθέστε INSTAGRAM_ACCESS_TOKEN για πραγματικές αναρτήσεις (βλ. README).</p>
      )}
    </section>
  );
}
