import { useEffect, useState } from "react";

export default function Header({ brand, hasTimeline }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={"header" + (scrolled ? " header--scrolled" : "")}>
      <a className="brand" href="#top" aria-label={brand || "Hangover The Brand"}>
        <span className="brand__word" aria-hidden="true">HANGOVER</span>
      </a>
      <nav className="nav" aria-label="Κύριο μενού">
        <a href="#event">Εκδήλωση</a>
        <a href="#instagram">Instagram</a>
        {hasTimeline && <a href="#archive">Προηγούμενες</a>}
      </nav>
    </header>
  );
}
