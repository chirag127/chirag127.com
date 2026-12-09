import type { FeaturedProject } from '../data/profile.ts';

export interface Repo {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  fork: boolean;
  archived: boolean;
  pushedAt: string;
  topics: string[];
}

interface RawRepo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
  archived: boolean;
  pushed_at: string;
  topics?: string[];
  private?: boolean;
}

/** Keep only the fields the site shows. The raw API object has about 80 keys. */
export function trimRepo(raw: RawRepo): Repo {
  return {
    name: raw.name,
    description: raw.description,
    url: raw.html_url,
    homepage: raw.homepage || null,
    language: raw.language,
    stars: raw.stargazers_count,
    fork: raw.fork,
    archived: raw.archived,
    pushedAt: raw.pushed_at,
    topics: raw.topics ?? [],
  };
}

/** Fetch every public repo of a user, 100 per page, following pages until a short page. */
export async function fetchRepos(user: string, token?: string, fetchImpl: typeof fetch = fetch): Promise<Repo[]> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'chirag127.com-build',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const out: Repo[] = [];
  for (let page = 1; page <= 20; page++) {
    const url = `https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&type=owner&sort=pushed&page=${page}`;
    const res = await fetchImpl(url, { headers });
    if (!res.ok) {
      throw new Error(
        `GitHub repos request failed: HTTP ${res.status} for page ${page}. Set GITHUB_TOKEN to raise the rate limit.`,
      );
    }
    const batch = (await res.json()) as RawRepo[];
    // The /users endpoint lists public repos only; this guard keeps it that way.
    out.push(...batch.filter(r => r.private !== true).map(trimRepo));
    if (batch.length < 100) break;
  }
  return out;
}

export interface FeaturedWithStats extends FeaturedProject {
  stars: number | null;
  archived: boolean;
  pushedAt: string | null;
  language: string | null;
  found: boolean;
}

export function mergeFeatured(featured: FeaturedProject[], repos: Repo[]): FeaturedWithStats[] {
  const byName = new Map(repos.map(r => [r.name.toLowerCase(), r]));
  return featured.map(f => {
    const r = f.repo ? byName.get(f.repo.toLowerCase()) : undefined;
    return {
      ...f,
      stars: r ? r.stars : null,
      archived: r?.archived ?? false,
      pushedAt: r?.pushedAt ?? null,
      language: r?.language ?? null,
      found: Boolean(r),
    };
  });
}

/** Non-fork, non-archived repos with a description that are not already featured. Stars first, then most recent push. */
export function moreRepos(repos: Repo[], featured: FeaturedProject[], owner: string): Repo[] {
  const skip = new Set(featured.map(f => f.repo?.toLowerCase()).filter(Boolean));
  skip.add(owner.toLowerCase());
  return repos
    .filter(r => !r.fork && !r.archived && r.description && !skip.has(r.name.toLowerCase()))
    .sort((a, b) => b.stars - a.stars || Date.parse(b.pushedAt) - Date.parse(a.pushedAt));
}

export function languageCounts(repos: Repo[], limit = 10): { language: string; count: number }[] {
  const m = new Map<string, number>();
  for (const r of repos) {
    if (r.fork || !r.language) continue;
    m.set(r.language, (m.get(r.language) ?? 0) + 1);
  }
  return [...m.entries()]
    .map(([language, count]) => ({ language, count }))
    .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language))
    .slice(0, limit);
}
