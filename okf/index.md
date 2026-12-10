---
okf_version: "0.3"
title: chirag127.com knowledge
description: Decisions, data sources and open items for the chirag127.com portfolio.
license: MIT
---

# chirag127.com knowledge

## Decisions (owner, 2026-12-10)

- Clear Paper is retired. The site will be rebuilt on Next.js 16 static export
  with default shadcn/ui, in the same phase as oriz.in. PR #2 (Astro shadcn
  rebuild) is closed; its tip is kept as tag `archive/feat/default-ui-rebuild`.
- Feed credentials are stored as GitHub repo secrets, uploaded by name from
  the owner's local `.env`. `ANILIST_USERNAME`, `STEAM_*` and
  `YOUTUBE_API_KEY` are empty there and are not set yet.

## Decisions (owner, 2026-12-09)

- Hosting: one Cloudflare Worker with static assets.
- Positioning: backend plus applied AI first. SAP CPQ and Lead-to-Cash is a domain strength.
- Content comes from the public chirag-me repo. Private details are never published.
- The employer is shown by name. Office city, phone, pay and family details are not.
- Deploy: workers.dev preview only. The chirag127.com DNS and routes stay untouched until the owner approves.

## Data sources at build time

- GitHub REST `users/chirag127/repos`, 100 per page. `GITHUB_TOKEN` is optional.
- DEV `api/articles?username=chirag127`.
- oriz.in `rss.xml`.

## Open items

- agent-forge has no public repo, so it is not listed.
- The DEV feed has duplicate titles. The build keeps the newest one.
