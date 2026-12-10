import { describe, expect, it } from 'vitest';
import { enabledGroupPages, isPageEnabled, isPathEnabled, PAGE_FLAGS_META } from '../../src/data/page-flags.ts';

describe('page flags', () => {
  it('turns every page on by default', () => {
    for (const m of PAGE_FLAGS_META) expect(isPageEnabled(m.key, {})).toBe(m.defaultEnabled);
  });

  it('turns a page off from the env', () => {
    expect(isPageEnabled('meHealth', { PUBLIC_PAGE_ME_HEALTH: 'false' })).toBe(false);
    expect(isPageEnabled('meHealth', { PUBLIC_PAGE_ME_HEALTH: 'off' })).toBe(false);
    expect(isPageEnabled('meHealth', { PUBLIC_PAGE_ME_HEALTH: 'true' })).toBe(true);
  });

  it('applies a flag to sub-pages', () => {
    const env = { PUBLIC_PAGE_LIBRARY_MUSIC: '0' };
    expect(isPathEnabled('/library/music/top-artists/', env)).toBe(false);
    expect(isPathEnabled('/library/books/', env)).toBe(true);
    expect(isPathEnabled('/llms.txt', env)).toBe(true);
  });

  it('hides disabled pages from the nav groups', () => {
    const items = enabledGroupPages('me', { PUBLIC_PAGE_ME_JOURNAL: 'false' }).map(m => m.key);
    expect(items).not.toContain('meJournal');
    expect(items).toContain('meNow');
  });

  it('has unique keys and paths', () => {
    expect(new Set(PAGE_FLAGS_META.map(m => m.key)).size).toBe(PAGE_FLAGS_META.length);
    expect(new Set(PAGE_FLAGS_META.map(m => m.path)).size).toBe(PAGE_FLAGS_META.length);
  });
});
