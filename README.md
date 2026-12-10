# chirag127.com

Portfolio of Chirag Singhal, backend and applied AI engineer.

- Astro 7 static site, served by one Cloudflare Worker with static assets.
- The current pages still use the retired Clear Paper styles. A rebuild on
  Next.js 16 static export with default shadcn/ui is planned (owner decision
  2026-12-10).
- Projects, languages and posts are read from GitHub, DEV and oriz.in at build time.
- The resume is available as an HTML page and as a printable PDF rendered at build time.

## Run

```sh
npm install
npx playwright install chromium
GITHUB_TOKEN=... npm run build
npm run lint
npm test
```

## Licence

MIT
