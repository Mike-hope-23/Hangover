# Events site (React + Supabase + Cloudflare Pages)

Single page: current event poster + description → Instagram feed → timeline of past events → footer with banner and legal info.
The client edits everything at **/admin** (no code).

## How the client edits content
Log in at `https://yoursite.com/admin`.
- **Εκδηλώσεις**: add an event (poster, title, date, venue, description). The page shows the *next upcoming* event as the main one. Once its date passes, or a newer one is added, it moves into the timeline automatically. Nothing to delete or reorder.
- **Κουμπιά & χορηγοί**: add buttons (tickets, Facebook event, any link) or sponsors (name + optional logo). Choose whether they appear on the current main event or only on one specific event.
- **Ρυθμίσεις**: organizer name, Instagram profile link, footer banner (+ optional link).

## Setup (once per client)
1. **Supabase**: create a NEW project. SQL Editor → run `supabase/schema.sql`. Then Authentication → Users → add the client's user, and run the `update auth.users ...` statement at the bottom of the schema to make them admin. They must log in again afterwards.
2. **Env vars**: copy `.env.example` to `.env` (local) and set the same variables in Cloudflare (Workers & Pages → the project → Settings → Variables and Secrets): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`), and as **Secret** `INSTAGRAM_ACCESS_TOKEN` (+ `INSTAGRAM_USER_ID` for `EAA` tokens). `VITE_` values are baked in at build time: after changing them, retry the latest deployment.
3. **Deploy**: push to GitHub and connect the repo in Cloudflare Pages. Build command `npm run build`, output directory `dist`. The Instagram function lives in `functions/api/instagram.js` and is picked up automatically. Every path (including /admin) serves the app automatically.
4. **Local dev**: `npm install`, `npm run dev`. Without Supabase variables the site runs in demo mode with mock events. To test with the Instagram function, run `npm run preview:cf` (builds, then serves on http://localhost:8788 with Cloudflare's local runner; it reads the token from `.env`).

## Instagram
The old Basic Display API is dead. Use *Instagram API with Instagram Login*:
1. The account must be a professional (Business or Creator) account.
2. developers.facebook.com → create an app → add the Instagram product → add the account as tester/roles → generate a token.
3. Exchange for a long-lived token (60 days) and put it in `INSTAGRAM_ACCESS_TOKEN`.
4. Refresh before it expires (token must be at least 24h old):
   `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=<TOKEN>`
   then update the secret in Cloudflare and retry the latest deployment. Put a calendar reminder every ~50 days (or automate with a scheduled function).
Until a token is set, the page shows demo tiles. The token never reaches the browser.

## Keeping costs at zero (free plans)
- **Images are shrunk in the browser before upload** (longest side 1600 px, banner 1920 px, WebP). Posters drop from several MB to a few hundred KB, which keeps Supabase egress (5 GB/month on Free) low. Images uploaded before this change stay full size: re-upload old posters once to shrink them.
- **Banner video** (MP4/WebM, max 15 MB) only downloads when the visitor scrolls near the footer. Keep it short and around 2–4 MB, no audio. Run `supabase/video-banner.sql` once on existing projects.
- **`.github/workflows/keep-alive.yml`** reads one row from Supabase every day (free GitHub Actions job), so a free project is never paused for a week of inactivity. Needs the repo secrets `SUPABASE_URL` and `SUPABASE_KEY`. Check it under GitHub → Actions → Supabase keep-alive.

## Replace before launch
- `src/legal.js`: company details and legal texts (placeholders; have a lawyer review).
- Footer banner: upload the designer's banner in /admin → Ρυθμίσεις (1600×240).
- Remove `public/mock/` once real content exists.

## Not tested live
The admin screens and the Instagram function were not run against a real Supabase project or Instagram token. The public page, timeline, dialogs and build were tested in demo mode.
