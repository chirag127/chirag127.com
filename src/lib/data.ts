/**
 * Build-time data. Each loader runs once per build (module-level promise) and
 * fails the build with a clear message instead of shipping empty sections.
 */
import { SITE } from '../data/profile.ts';
import { fetchRepos, type Repo } from './github.ts';
import { devPosts, parseRss, type Post } from './feeds.ts';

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
  oriz ??= getText('https://oriz.in/rss.xml').then(parseRss);
  return oriz;
}

export function getDevPosts(): Promise<Post[]> {
  dev ??= getText(`https://dev.to/api/articles?username=${SITE.githubUser}&per_page=100`).then(t =>
    devPosts(JSON.parse(t)),
  );
  return dev;
}

export const BUILD_DATE = new Date().toISOString().slice(0, 10);
