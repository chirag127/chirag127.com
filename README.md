# chirag127.com

Personal site and portfolio of Chirag Singhal, backend and applied AI engineer.

- Astro 7 static site with React 19 islands, Tailwind CSS 4 and default shadcn/ui (light and dark mode).
- Served by one Cloudflare Worker with static assets (`wrangler.jsonc`), under a 100 KB gzip JS budget per page.
- Full `me.oriz.in` parity: Work, Library, Me, Connect, Resume (HTML + build-time PDF), Digital Twin AI chat, per-page public flags, and optional Firebase Auth (Google and email link) pin sync.
- Public feeds refresh daily via GitHub Actions into `src/data/feeds/*.json`; no API key reaches the browser.

## Run

```sh
npm install
npx playwright install chromium
GITHUB_TOKEN=... npm run build
npm run typecheck
npm run lint
npm test
```

## Licence

MIT for code, CC-BY-4.0 for prose.
