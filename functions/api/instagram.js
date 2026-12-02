// Cloudflare Pages Function: answers GET /api/instagram with the latest Instagram posts
// of the account that owns INSTAGRAM_ACCESS_TOKEN. The token stays on Cloudflare;
// the browser only ever sees the posts.
//
// Two token types are supported:
//  - "IG..." tokens (Instagram API with Instagram Login)  -> graph.instagram.com/me/media
//  - "EAA..." tokens (Unified / Facebook login)           -> graph.facebook.com/{INSTAGRAM_USER_ID}/media
//    (needs INSTAGRAM_USER_ID: the numeric Instagram account ID shown in the Meta dashboard)
//
// Variables come from Cloudflare (Settings > Variables and Secrets) or, locally, from .dev.vars.

const FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
const CACHE_SECONDS = 900; // ask Instagram at most every 15 minutes per Cloudflare location

const json = (body, status, cache) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": cache },
  });

export async function onRequestGet({ request, env, waitUntil }) {
  const token = env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    // Not set up yet: the page shows demo tiles instead.
    return json({ configured: false, posts: [] }, 200, "no-store");
  }

  // Serve a recent copy when we have one, so most visits never reach Instagram.
  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/instagram", request.url).toString(), { method: "GET" });
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  // Optional: pin an API version, e.g. INSTAGRAM_API_VERSION=v23.0. Empty = Meta's default.
  const v = env.INSTAGRAM_API_VERSION ? env.INSTAGRAM_API_VERSION + "/" : "";
  const isFacebookToken = token.startsWith("EAA");
  const userId = env.INSTAGRAM_USER_ID;

  if (isFacebookToken && !userId) {
    console.error("Token starts with EAA (Facebook login): set INSTAGRAM_USER_ID too.");
    return json(
      { configured: true, error: true, detail: "Missing INSTAGRAM_USER_ID for this token type.", posts: [] },
      502,
      "no-store"
    );
  }

  const base = isFacebookToken
    ? `https://graph.facebook.com/${v}${encodeURIComponent(userId)}/media`
    : `https://graph.instagram.com/${v}me/media`;
  const url = `${base}?fields=${FIELDS}&limit=12&access_token=${encodeURIComponent(token)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      // Common causes: expired token, wrong token type, missing permission. See README.
      const body = await res.text();
      console.error("Instagram API error", res.status, body);
      let detail = "";
      try { detail = JSON.parse(body)?.error?.message || ""; } catch {}
      return json({ configured: true, error: true, status: res.status, detail, posts: [] }, 502, "no-store");
    }
    const data = await res.json();
    const posts = (data.data || [])
      .map((p) => ({
        id: p.id,
        caption: p.caption || "",
        type: p.media_type,
        image: p.media_type === "VIDEO" ? p.thumbnail_url || p.media_url : p.media_url,
        permalink: p.permalink,
        timestamp: p.timestamp,
      }))
      .filter((p) => p.image && p.permalink)
      .slice(0, 9);

    const response = json(
      { configured: true, posts },
      200,
      `public, max-age=300, s-maxage=${CACHE_SECONDS}`
    );
    waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch (e) {
    console.error("Instagram fetch failed", e);
    return json({ configured: true, error: true, posts: [] }, 502, "no-store");
  }
}
