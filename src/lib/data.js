import { supabase, supabaseConfigured } from "./supabase";
import { MOCK } from "./mock";

export async function loadSite() {
  if (!supabaseConfigured) return { ...MOCK, mock: true };

  const [events, links, settings] = await Promise.all([
    supabase.from("events").select("*").eq("published", true),
    supabase.from("links").select("*").eq("visible", true).order("sort_order"),
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  const err = events.error || links.error || settings.error;
  if (err) throw err;

  return {
    events: events.data,
    links: links.data,
    settings: settings.data || {},
    mock: false,
  };
}
