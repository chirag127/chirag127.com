export interface NpmPackage {
  name: string;
  description: string | null;
  version: string;
  url: string;
}

interface RawSearch {
  objects?: { package?: { name?: string; description?: string; version?: string; links?: { npm?: string } } }[];
}

export const npmSearchUrl = (maintainer: string): string =>
  `https://registry.npmjs.org/-/v1/search?text=maintainer:${encodeURIComponent(maintainer)}&size=250`;

/**
 * Packages a maintainer publishes on npm, sorted by name.
 * The section is optional, so a failed request logs a warning and returns [].
 */
export async function fetchNpmPackages(
  maintainer: string,
  fetchImpl: typeof fetch = fetch,
  log: (msg: string) => void = console.warn,
): Promise<NpmPackage[]> {
  const url = npmSearchUrl(maintainer);
  try {
    const res = await fetchImpl(url, { headers: { 'User-Agent': 'chirag127.com-build' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as RawSearch;
    return (body.objects ?? [])
      .map(o => o.package)
      .filter((p): p is NonNullable<typeof p> => Boolean(p?.name && p.version))
      .map(p => ({
        name: p.name as string,
        description: p.description?.trim() || null,
        version: p.version as string,
        url: p.links?.npm && /^https:\/\//.test(p.links.npm) ? p.links.npm : `https://www.npmjs.com/package/${p.name}`,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    log(`npm packages request failed for ${url}: ${err instanceof Error ? err.message : String(err)}; section skipped`);
    return [];
  }
}
