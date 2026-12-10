// Build guard for dist/:
// - at most 18,000 files (Cloudflare Workers Free allows 20,000 static assets) and no file over 25 MiB;
// - no source maps;
// - JS budget: the scripts a page loads up front (module scripts, modulepreloads, island component and
//   renderer URLs, plus their static imports) must stay under 100 KB gzip per page. Dynamic imports
//   (loaded only after a click) are not counted.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = resolve(process.argv[2] ?? 'dist');
const FILE_LIMIT = 18_000;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const JS_BUDGET_GZIP = 100 * 1024;

if (!existsSync(DIST)) {
  console.error(`Missing build output: ${DIST}`);
  process.exit(1);
}

const files: string[] = [];
const walk = (dir: string): void => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(p);
  }
};
walk(DIST);

const problems: string[] = [];
for (const f of files) {
  if (statSync(f).size > MAX_FILE_BYTES) problems.push(`over 25 MiB: ${relative(DIST, f)}`);
  if (f.endsWith('.map')) problems.push(`source map in dist: ${relative(DIST, f)}`);
}
if (files.length > FILE_LIMIT) problems.push(`${files.length} files; limit ${FILE_LIMIT}`);

const gz = new Map<string, number>();
const gzipSize = (file: string): number => {
  let n = gz.get(file);
  if (n === undefined) {
    n = gzipSync(readFileSync(file)).length;
    gz.set(file, n);
  }
  return n;
};
const STATIC_IMPORT = /(?:\bfrom|\bimport)\s*["']([^"']+\.js)["']/g;
function collect(file: string, seen: Set<string>): void {
  if (seen.has(file) || !existsSync(file)) return;
  seen.add(file);
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(STATIC_IMPORT)) {
    const spec = m[1];
    const next = spec.startsWith('/') ? join(DIST, spec) : resolve(dirname(file), spec);
    collect(next, seen);
  }
}
const ENTRY =
  /(?:<script[^>]+type="module"[^>]+src|<link[^>]+rel="modulepreload"[^>]+href|component-url|renderer-url|before-hydration-url)="([^"]+\.js)"/g;

let worst = { page: '', bytes: 0 };
let pages = 0;
for (const f of files.filter(x => x.endsWith('.html'))) {
  pages += 1;
  const html = readFileSync(f, 'utf8');
  const seen = new Set<string>();
  for (const m of html.matchAll(ENTRY)) {
    if (m[1].startsWith('/')) collect(join(DIST, m[1]), seen);
  }
  const bytes = [...seen].reduce((n, s) => n + gzipSize(s), 0);
  const page = relative(DIST, f).replaceAll('\\', '/');
  if (bytes > worst.bytes) worst = { page, bytes };
  if (bytes > JS_BUDGET_GZIP)
    problems.push(`JS budget: ${page} loads ${(bytes / 1024).toFixed(1)} KB gzip (limit 100 KB)`);
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(
  `dist check OK: ${files.length}/${FILE_LIMIT} files, ${pages} pages, largest JS per page ${(worst.bytes / 1024).toFixed(1)} KB gzip (${worst.page || 'none'}), limit 100 KB`,
);
