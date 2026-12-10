# chirag127.com repository rules

Personal site and portfolio of Chirag Singhal. Astro 7 static site with React 19
islands, Tailwind CSS 4 and default shadcn/ui (light and dark mode), served by
one Cloudflare Worker with static assets (`wrangler.jsonc`, no Pages).

- Profile content lives in `src/data/profile.ts` and `src/data/personal.ts`.
  Per-page public visibility flags live in `src/data/page-flags.ts`.
- GitHub repos, npm packages, DEV articles and the oriz.in RSS feed are read at
  build time. Other feeds (ListenBrainz, AniList, MAL v2, TMDB, Trakt, Open
  Library, Podcast RSS, Habitica, Toggl, WakaTime, Notion) are refreshed into
  `src/data/feeds/*.json` by `scripts/fetch-feeds.ts` (daily GitHub Action).
- Never publish phone numbers, pay, notice period, family details, home or
  office city, job-search targets, private data files, keys or tokens.
  `tests/unit/privacy.test.ts` scans both `dist/` and `src/data/feeds/`.
- Speed budget: every page stays under 100 KB gzip of upfront JS, enforced by
  `scripts/check-dist.ts` on every build.
- AI digital twin (`/me/twin/`): official free tiers first (Pollinations, Puter,
  visitor's own Gemini/Groq/OpenRouter key), with the browser `g4f.dev` client
  imported from CDN only as the last fallback.
- Deploy goes to the workers.dev preview only. Do not add routes or custom
  domains without the owner's approval.

## Commands

| Job | Command | Healthy output ends with |
| --- | --- | --- |
| Build | `npm run build` | `dist check OK: ... largest JS per page ... limit 100 KB` |
| Lint | `npm run lint` | no errors, exit 0 |
| Typecheck | `npm run typecheck` | `- 0 errors` |
| Unit tests | `npm run test:unit` | `Tests  45 passed (45)` |
| E2E tests (axe AA, light + dark, 390px + 1440px) | `npm run test:e2e` | `90 passed` |
| Refresh feeds | `npm run fetch:feeds` | `feeds written to src/data/feeds: ...` |
| Preview deploy | `npm run deploy:preview` | a `*.workers.dev` URL |

Set `GITHUB_TOKEN` for the build to avoid the 60 requests/hour GitHub limit.
Run the build before the tests; the tests read `dist/`.
