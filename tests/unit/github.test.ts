import { describe, expect, it } from 'vitest';
import { fetchRepos, languageCounts, mergeFeatured, moreRepos, trimRepo, type Repo } from '../../src/lib/github.ts';
import { FEATURED } from '../../src/data/profile.ts';

const raw = (name: string, extra: Record<string, unknown> = {}) => ({
  name,
  description: `${name} desc`,
  html_url: `https://github.com/chirag127/${name}`,
  homepage: '',
  language: 'TypeScript',
  stargazers_count: 1,
  fork: false,
  archived: false,
  pushed_at: '2026-01-01T00:00:00Z',
  owner: { login: 'chirag127' },
  ...extra,
});

describe('trimRepo', () => {
  it('keeps only the shown fields', () => {
    const r = trimRepo(raw('x', { topics: ['ai'] }));
    expect(Object.keys(r).sort()).toEqual([
      'archived',
      'description',
      'fork',
      'homepage',
      'language',
      'name',
      'pushedAt',
      'stars',
      'topics',
      'url',
    ]);
    expect(r.homepage).toBeNull();
  });
});

describe('fetchRepos', () => {
  it('follows pages until a short page and drops private repos', async () => {
    const calls: string[] = [];
    const fake = (async (url: string) => {
      calls.push(url);
      const page = Number(new URL(url).searchParams.get('page'));
      const body =
        page === 1
          ? Array.from({ length: 100 }, (_, i) => raw(`r${i}`))
          : [raw('last'), raw('secret', { private: true })];
      return new Response(JSON.stringify(body), { status: 200 });
    }) as typeof fetch;
    const repos = await fetchRepos('chirag127', undefined, fake);
    expect(calls).toHaveLength(2);
    expect(repos).toHaveLength(101);
    expect(repos.some(r => r.name === 'secret')).toBe(false);
  });

  it('throws a clear error on HTTP failure', async () => {
    const fake = (async () => new Response('rate limited', { status: 403 })) as typeof fetch;
    await expect(fetchRepos('chirag127', undefined, fake)).rejects.toThrow(/HTTP 403/);
  });
});

describe('mergeFeatured and moreRepos', () => {
  const repos: Repo[] = [
    trimRepo(raw('rag-lens', { stargazers_count: 5, archived: true })),
    trimRepo(raw('other', { stargazers_count: 9 })),
    trimRepo(raw('older', { stargazers_count: 9, pushed_at: '2020-01-01T00:00:00Z' })),
    trimRepo(raw('forked', { fork: true })),
    trimRepo(raw('nodesc', { description: null })),
    trimRepo(raw('chirag127')),
  ];

  it('adds live stars and archive state, and marks missing repos', () => {
    const m = mergeFeatured(FEATURED, repos);
    const rag = m.find(p => p.repo === 'rag-lens');
    expect(rag?.stars).toBe(5);
    expect(rag?.archived).toBe(true);
    const go = m.find(p => p.repo === 'go-vault');
    expect(go?.found).toBe(false);
    expect(go?.stars).toBeNull();
  });

  it('lists only active, described, non-featured, non-fork repos by stars then push', () => {
    expect(moreRepos(repos, FEATURED, 'chirag127').map(r => r.name)).toEqual(['other', 'older']);
  });

  it('counts languages without forks', () => {
    expect(languageCounts(repos)).toEqual([{ language: 'TypeScript', count: 5 }]);
  });
});
