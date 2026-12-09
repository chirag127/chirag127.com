---
type: Index
title: chirag127.com knowledge
updated: 2026-12-09
---

# chirag127.com knowledge

## Decisions (owner, 2026-12-09)

- Same stack as oriz.in: Astro, Clear Paper, one Cloudflare Worker with static assets.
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
