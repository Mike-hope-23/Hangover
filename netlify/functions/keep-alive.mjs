// Runs once a day on Netlify (free) and reads one row from Supabase.
// Free Supabase projects pause after a week without activity; between events the site
// can go quiet, and a paused project means the page can't load its events.
// This small daily read counts as activity, so the project stays awake.
//
// Uses the same public values as the site. In Netlify > Environment variables, make sure
// VITE_SUPABASE_URL and the key include the "Functions" scope (the default is all scopes).

export const config = { schedule: "@daily" };

export default async () => {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("keep-alive: Supabase variables are missing for functions.");
    return new Response("missing env", { status: 500 });
  }

  const res = await fetch(`${url}/rest/v1/site_settings?select=id&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  console.log(`keep-alive: Supabase answered ${res.status}`);
  return new Response(res.ok ? "ok" : "supabase error", { status: res.ok ? 200 : 502 });
};
