/**
 * Build-time data. Each loader runs once per build (module-level promise) and
 * fails the build with a clear message instead of shipping empty sections.
 */
import { SITE } from '../data/profile.ts';
import { fetchRepos, type Repo } from './github.ts';
import { devPosts, parseRss, type Post } from './feeds.ts';
import { fetchNpmPackages, type NpmPackage } from './npm.ts';

let repos: Promise<Repo[]> | undefined;
let oriz: Promise<Post[]> | undefined;
let dev: Promise<Post[]> | undefined;

export function getRepos(): Promise<Repo[]> {
  repos ??= fetchRepos(SITE.githubUser, process.env.GITHUB_TOKEN || undefined);
  return repos;
}

async function getText(url: string): Promise<string> {
  const res = await fetch(url, { headers: { 'User-Agent': 'chirag127.com-build' } });
  if (!res.ok) throw new Error(`Feed request failed: HTTP ${res.status} for ${url}`);
  return res.text();
}

export function getOrizPosts(): Promise<Post[]> {
  // Optional: the oriz.in hub feed may be empty or down (api-audit 2026-12-09); the page then shows DEV only.
  oriz ??= getText('https://oriz.in/rss.xml')
    .then(parseRss)
    .catch((err: unknown) => {
      console.warn(`oriz.in feed skipped: ${err instanceof Error ? err.message : String(err)}`);
      return [];
    });
  return oriz;
}

export function getDevPosts(): Promise<Post[]> {
  dev ??= getText(`https://dev.to/api/articles?username=${SITE.githubUser}&per_page=100`).then(t =>
    devPosts(JSON.parse(t)),
  );
  return dev;
}

let npm: Promise<NpmPackage[]> | undefined;

/** Optional section: an npm failure logs and yields [] instead of failing the build. */
export function getNpmPackages(): Promise<NpmPackage[]> {
  // Packages tied to private data (see tests/unit/privacy.test.ts) are never listed.
  npm ??= fetchNpmPackages(SITE.githubUser).then(list =>
    list.filter(p => !/networth|gmail-|maps-places/i.test(p.name)),
  );
  return npm;
}

export const BUILD_DATE = new Date().toISOString().slice(0, 10);
