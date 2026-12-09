// Guards the public site against private details. Runs on the built HTML in dist/.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';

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
  ['private data files', /networth|habitica|gmail-|fit-daily|notion-journal/i],
  ['target employer', /deloitte/i],
  ['former employer name', /qrsay/i],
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
