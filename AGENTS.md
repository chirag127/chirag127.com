# chirag127.com repository rules

Portfolio of Chirag Singhal. Astro 7 static site, one Cloudflare Worker with
static assets (`wrangler.jsonc`, no Pages).

- Clear Paper is retired (owner decision 2026-12-10). The site will be rebuilt
  on Next.js 16 static export with default shadcn/ui. Until then the Clear
  Paper files below stay as they are. Do not extend them.
- Feed credentials are GitHub repo secrets (names match the owner's local
  `.env`). Never print or commit their values.

- Content lives in `src/data/profile.ts`. Projects, languages and posts are
  read from GitHub, DEV and the oriz.in RSS feed at build time.
- Never publish phone numbers, pay, notice period, family details, home or
  office city, job-search targets or private data files.
  `tests/unit/privacy.test.ts` scans the built HTML for them.
- `public/clear-paper.css` and `stylelint/clear-paper.json` are copies from
  `chirag127/clear-paper`. Do not edit them; run `npm run sync:clear-paper`.
- `public/site.css` uses token variables only. No motion, sticky headers,
  dark mode or colour literals.
- Deploy goes to the workers.dev preview only. Do not add routes or custom
  domains without the owner's approval.

## Commands

| Job | Command | Healthy output ends with |
| --- | --- | --- |
| Build | `npm run build` | `resume PDF written: dist/resume/chirag-singhal-resume.pdf (... bytes)` |
| Lint | `npm run lint` | no errors, exit 0 |
| Typecheck | `npm run typecheck` | `- 0 errors` |
| Unit tests | `npm run test:unit` | `Tests  24 passed (24)` |
| E2E tests (axe AAA, 390px and 1440px) | `npm run test:e2e` | `58 passed` |
| Preview deploy | `npm run deploy:preview` | a `*.workers.dev` URL |

Set `GITHUB_TOKEN` for the build to avoid the 60 requests/hour GitHub limit.
Run the build before the tests; the tests read `dist/`.
