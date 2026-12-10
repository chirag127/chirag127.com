// Guards the public site against private details. Runs on the built HTML in dist/.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const FEEDS = 'src/data/feeds';

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return p.endsWith('.html') ? [p] : [];
  });
}

const BANNED: [string, RegExp][] = [
  ['phone number', /\+91|74284|\b[6-9]\d{4}[-\s]?\d{5}\b/],
  ['pay', /\bCTC\b|\bLPA\b|in-hand|salary/i],
  ['notice period', /notice period/i],
  ['office or home city', /Bhubaneswar|Ghaziabad/i],
  ['family business', /Pashu|Sri Ganesh/i],
  ['private data files', /networth\.json|habitica-user|gmail-(?:profile|inbox)|fit-daily\.json|notion-journal\.json|maps-(?:places|locations)/i],
  ['family details', /PUBLIC_FAMILY|family business/i],
  ['heart rate', /heart_rate|heart rate/i],
  ['target employer', /deloitte/i],
];

describe('privacy guard', () => {
  it('has a build to scan', () => {
    expect(existsSync(DIST), 'Run `npm run build` before `npm test`').toBe(true);
  });

  const files = existsSync(DIST) ? htmlFiles(DIST) : [];
  for (const [label, re] of BANNED) {
    it(`built pages contain no ${label}`, () => {
      expect(files.length).toBeGreaterThan(5);
      const hits = files.filter(f => re.test(readFileSync(f, 'utf8')));
      expect(hits).toEqual([]);
    });
  }
});

describe('feed snapshots', () => {
  const feeds = existsSync(FEEDS) ? readdirSync(FEEDS).filter(f => f.endsWith('.json')) : [];
  it('exist', () => expect(feeds.length).toBeGreaterThan(10));
  it('hold no keys, tokens, emails or account fields', () => {
    const bad = /api[_-]?key|access[_-]?token|refresh[_-]?token|apiToken|@gmail\.com|"auth":\s*\{|pushDevices|heart_rate|calories/i;
    expect(feeds.filter(f => bad.test(readFileSync(join(FEEDS, f), 'utf8')))).toEqual([]);
  });
});
