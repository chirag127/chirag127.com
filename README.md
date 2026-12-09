# chirag127.com

Portfolio of Chirag Singhal, backend and applied AI engineer.

- Astro 7 static site with the [Clear Paper](https://github.com/chirag127/clear-paper) design system.
- Served by one Cloudflare Worker with static assets.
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
