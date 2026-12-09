export interface Post {
  title: string;
  url: string;
  date: string | null;
  source: 'oriz.in' | 'DEV';
}

function decode(s: string): string {
  return s
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
}

function tag(block: string, name: string): string | null {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]) : null;
}

/** Minimal RSS 2.0 item parser: title, link, pubDate. */
export function parseRss(xml: string): Post[] {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/g) ?? [];
  return items
    .map(block => {
      const title = tag(block, 'title');
      const url = tag(block, 'link');
      const pub = tag(block, 'pubDate');
      const d = pub ? new Date(pub) : null;
      return {
        title: title ?? '',
        url: url ?? '',
        date: d && !Number.isNaN(d.getTime()) ? d.toISOString() : null,
        source: 'oriz.in' as const,
      };
    })
    .filter(p => p.title && /^https:\/\//.test(p.url));
}

interface DevArticle {
  title: string;
  url: string;
  published_at: string | null;
}

/** DEV articles, newest first, one entry per title (DEV has some duplicate posts). */
export function devPosts(articles: DevArticle[]): Post[] {
  const seen = new Set<string>();
  return [...articles]
    .sort((a, b) => Date.parse(b.published_at ?? '') - Date.parse(a.published_at ?? ''))
    .filter(a => {
      const key = a.title.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return /^https:\/\//.test(a.url);
    })
    .map(a => ({ title: a.title.trim(), url: a.url, date: a.published_at, source: 'DEV' as const }));
}

export function formatDate(iso: string | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
