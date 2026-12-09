import { describe, expect, it } from 'vitest';
import { graph, PERSON_ID, personSchema, profilePageSchema } from '../../src/lib/jsonld.ts';

describe('JSON-LD', () => {
  it('describes the Person with profiles and no phone', () => {
    const p = personSchema();
    expect(p['@type']).toBe('Person');
    expect(p.name).toBe('Chirag Singhal');
    expect(p.sameAs).toContain('https://github.com/chirag127');
    expect(p.sameAs).toContain('https://www.linkedin.com/in/chirag127/');
    expect(JSON.stringify(p)).not.toMatch(/telephone|\+91/);
  });

  it('links ProfilePage to the Person', () => {
    const page = profilePageSchema('/about/', 'About', '2026-12-09');
    expect(page['@type']).toBe('ProfilePage');
    expect(page.url).toBe('https://chirag127.com/about/');
    expect(page.mainEntity).toEqual({ '@id': PERSON_ID });
  });

  it('escapes "<" so the script element cannot be closed', () => {
    const s = graph([{ '@type': 'Thing', name: '</script><b>' }]);
    expect(s).not.toContain('<');
    expect(JSON.parse(s)['@graph'][0].name).toBe('</script><b>');
  });
});
