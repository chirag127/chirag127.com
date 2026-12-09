import { describe, expect, it } from 'vitest';
import { devPosts, formatDate, parseRss } from '../../src/lib/feeds.ts';

describe('parseRss', () => {
  it('reads title, link and date, with CDATA and entities', () => {
    const xml = `<rss><channel><title>oriz</title><link>https://oriz.in</link>
      <item><title><![CDATA[Tax &amp; you]]></title><link>https://oriz.in/blog/tax/</link><pubDate>Tue, 08 Dec 2026 10:00:00 GMT</pubDate></item>
      <item><title>No link</title></item>
      <item><title>Insecure</title><link>http://example.com</link></item>
    </channel></rss>`;
    const posts = parseRss(xml);
    expect(posts).toEqual([
      { title: 'Tax & you', url: 'https://oriz.in/blog/tax/', date: '2026-12-08T10:00:00.000Z', source: 'oriz.in' },
    ]);
  });

  it('returns an empty list for a feed with no items', () => {
    expect(parseRss('<rss><channel><title>x</title></channel></rss>')).toEqual([]);
  });
});

describe('devPosts', () => {
  it('sorts newest first and removes duplicate titles', () => {
    const posts = devPosts([
      { title: 'A', url: 'https://dev.to/a1', published_at: '2025-01-01T00:00:00Z' },
      { title: 'A ', url: 'https://dev.to/a2', published_at: '2025-02-01T00:00:00Z' },
      { title: 'B', url: 'https://dev.to/b', published_at: '2025-03-01T00:00:00Z' },
    ]);
    expect(posts.map(p => p.url)).toEqual(['https://dev.to/b', 'https://dev.to/a2']);
  });
});

describe('formatDate', () => {
  it('formats in UTC and handles null', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDate('2026-12-08T23:30:00Z')).toMatch(/8 Dec 2026/);
  });
});
