---
type: Index
title: chirag127.com knowledge
updated: 2026-12-10
---

# chirag127.com knowledge

## Decisions (owner, 2026-12-10)

- Stack: Astro 7 static site, React 19 islands, Tailwind CSS 4, default shadcn/ui look with light and dark mode (Clear Paper retired). Served by one Cloudflare Worker with static assets.
- Full `me.oriz.in` parity across Work, Library, Me, Connect, Resume (HTML + PDF), Digital Twin and Account pin sync.
- Personal pages are public with per-page on/off flags in `src/data/page-flags.ts` (`PUBLIC_PAGE_<KEY>=false` turns a page off at build time).
- QRsay.com is shown by name on `/work/career/`. TCS stays. Office city, home city, phone, pay, notice period, family details and private files are never published (`tests/unit/privacy.test.ts`).
- API audit fixes applied: ListenBrainz replaces Last.fm and Spotify; MAL API v2 replaces Jikan; Open Library replaces Goodreads; DEV + optional oriz.in RSS replaces dead `blog.oriz.in` and paid Hashnode; Reddit is a static profile link; Cloudflare Web Analytics replaces paid Plausible; Notion uses `Notion-Version: 2026-12-01` data sources; Toggl sends `end_date`; Trakt computes from history; WakaTime uses Bearer/Basic auth.
- Digital Twin (`/me/twin/`): official free tiers first (Pollinations, Puter, visitor BYOK for Gemini, Groq, OpenRouter), then the browser `g4f.dev` CDN client only as the last fallback.
- Sign-in (`/account/`): optional Firebase Auth (Google and email link only) with Firestore `users/{uid}` rules.
- Analytics: Cloudflare Web Analytics always on when configured; GA4 and Clarity only after consent. Ads are lazy-loaded below main content and off by default (`PUBLIC_ADS_ENABLED`).
- Deploy: workers.dev preview only; chirag127.com DNS stays untouched until approved.

## Data sources

- Build time: GitHub REST `users/chirag127/repos`, npm registry search, DEV articles API, optional `oriz.in/rss.xml`.
- Daily Action (`scripts/fetch-feeds.ts` -> `src/data/feeds/*.json`): ListenBrainz, AniList, MyAnimeList v2, TMDB, Trakt, Open Library, iTunes/Podcast RSS, Habitica (tasks + level only, never raw user object), Toggl, WakaTime, Notion (metadata only, no notes/URLs).

## Open items

- `agent-forge` has no public repo, so it is not listed.
- Add feed secrets to GitHub Actions if live daily refresh is wanted for keyed sources (missing secrets keep the last committed snapshot).
