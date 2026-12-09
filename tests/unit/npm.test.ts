import { describe, expect, it, vi } from 'vitest';
import { fetchNpmPackages, npmSearchUrl } from '../../src/lib/npm.ts';

const ok = (body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));

describe('fetchNpmPackages', () => {
  it('lists name, description, version and npm link, sorted by name', async () => {
    const fetchImpl = ok({
      objects: [
        {
          package: {
            name: 'zeta',
            description: ' Z pkg ',
            version: '2.0.0',
            links: { npm: 'https://www.npmjs.com/package/zeta' },
          },
        },
        { package: { name: 'alpha', version: '1.0.0' } },
        { package: { description: 'no name' } },
      ],
    });
    const log = vi.fn();
    const pkgs = await fetchNpmPackages('chirag127', fetchImpl as unknown as typeof fetch, log);
    expect(fetchImpl).toHaveBeenCalledWith(npmSearchUrl('chirag127'), expect.anything());
    expect(npmSearchUrl('chirag127')).toBe('https://registry.npmjs.org/-/v1/search?text=maintainer:chirag127&size=250');
    expect(pkgs).toEqual([
      { name: 'alpha', description: null, version: '1.0.0', url: 'https://www.npmjs.com/package/alpha' },
      { name: 'zeta', description: 'Z pkg', version: '2.0.0', url: 'https://www.npmjs.com/package/zeta' },
    ]);
    expect(log).not.toHaveBeenCalled();
  });

  it('returns [] and logs on an HTTP error', async () => {
    const fetchImpl = vi.fn(async () => new Response('nope', { status: 503 }));
    const log = vi.fn();
    expect(await fetchNpmPackages('chirag127', fetchImpl as unknown as typeof fetch, log)).toEqual([]);
    expect(log).toHaveBeenCalledWith(expect.stringMatching(/HTTP 503/));
  });

  it('returns [] and logs on a network error or bad JSON', async () => {
    const log = vi.fn();
    const down = vi.fn(async () => {
      throw new Error('ENOTFOUND');
    });
    expect(await fetchNpmPackages('x', down as unknown as typeof fetch, log)).toEqual([]);
    const bad = vi.fn(async () => new Response('not json', { status: 200 }));
    expect(await fetchNpmPackages('x', bad as unknown as typeof fetch, log)).toEqual([]);
    expect(log).toHaveBeenCalledTimes(2);
  });
});
