import { useEffect, useRef, useState } from "react";

export default function Header({ brand, hasTimeline }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false); // mobile menu
  const headerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on Escape, on a tap outside the header, or when the screen gets wide.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onPointer = (e) => headerRef.current && !headerRef.current.contains(e.target) && setOpen(false);
    const wide = window.matchMedia("(min-width: 641px)");
    const onWide = (e) => e.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      ref={headerRef}
      className={"header" + (scrolled ? " header--scrolled" : "") + (open ? " header--open" : "")}
    >
      <a className="brand" href="#top" aria-label={brand || "Hangover The Brand"} onClick={close}>
        <span className="brand__word" aria-hidden="true">HANGOVER</span>
      </a>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="main-nav"
        aria-label={open ? "Κλείσιμο μενού" : "Άνοιγμα μενού"}
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true" />
      </button>
      <nav id="main-nav" className={"nav" + (open ? " nav--open" : "")} aria-label="Κύριο μενού">
        <a href="#event" onClick={close}>Εκδήλωση</a>
        <a href="#instagram" onClick={close}>Instagram</a>
        {hasTimeline && <a href="#archive" onClick={close}>Προηγούμενες</a>}
      </nav>
    </header>
  );
}
