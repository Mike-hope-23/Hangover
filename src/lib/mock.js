// Demo content shown until Supabase is configured (see README).
// Dates are relative to today so the demo always has one upcoming event.
const day = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const lorem =
  "Εδώ μπαίνει η περιγραφή της εκδήλωσης. Το κείμενο αλλάζει από τον διαχειριστή για κάθε νέα εκδήλωση: πρόγραμμα, ώρες, είσοδος και ό,τι άλλο χρειάζεται ο επισκέπτης.\n\nΜπορείς να γράψεις περισσότερες από μία παραγράφους. Οι κενές γραμμές διατηρούνται όπως τις γράφεις.";

export const MOCK = {
  events: [
    {
      id: "e1",
      title: "Τίτλος νέας εκδήλωσης",
      event_date: day(21),
      date_text: null,
      venue: "Χώρος διεξαγωγής, Πόλη",
      description: lorem,
      poster_url: "/mock/poster-1.svg",
    },
    {
      id: "e2",
      title: "Καλοκαιρινή σκηνή",
      event_date: day(-70),
      venue: "Κεντρική πλατεία",
      description: lorem,
      poster_url: "/mock/poster-2.svg",
    },
    {
      id: "e3",
      title: "Ανοιξιάτικο φεστιβάλ",
      event_date: day(-190),
      venue: "Πάρκο πόλης",
      description: lorem,
      poster_url: "/mock/poster-3.svg",
    },
    {
      id: "e4",
      title: "Χειμωνιάτικη βραδιά",
      event_date: day(-420),
      venue: "Πολιτιστικό κέντρο",
      description: lorem,
      poster_url: "/mock/poster-4.svg",
    },
    {
      id: "e5",
      title: "Πρώτη διοργάνωση",
      event_date: day(-800),
      venue: "Παλιό εργοστάσιο",
      description: lorem,
      poster_url: "/mock/poster-5.svg",
    },
  ],
  links: [
    { id: "l1", event_id: "e1", label: "Εισιτήρια", url: "https://example.com", kind: "link", logo_url: null, sort_order: 1 },
    { id: "l2", event_id: "e1", label: "Χορηγός Α", url: "https://example.com", kind: "sponsor", logo_url: null, sort_order: 2 },
    { id: "l3", event_id: "e1", label: "Χορηγός Β", url: "https://example.com", kind: "sponsor", logo_url: null, sort_order: 3 },
    { id: "l4", event_id: "e2", label: "Φωτογραφίες", url: "https://example.com", kind: "link", logo_url: null, sort_order: 1 },
    { id: "l5", event_id: "e2", label: "Χορηγός Α", url: "https://example.com", kind: "sponsor", logo_url: null, sort_order: 2 },
  ],
  settings: {
    brand_name: "Όνομα διοργανωτή",
    instagram_url: "https://www.instagram.com/instagram/",
    banner_url: "/mock/banner.svg",
    banner_link: "",
  },
};
