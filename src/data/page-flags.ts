/**
 * Per-page public visibility flags for chirag127.com.
 * Every personal page is public by default (owner decision 2026-12-09 / 2026-12-10),
 * and can be toggled off here or via PUBLIC_PAGE_<KEY>=false at build time.
 * Disabled pages render a paused notice with noindex and are omitted from nav and sitemap.
 */

export type PageFlagKey =
  | 'work'
  | 'workCareer'
  | 'workProjects'
  | 'workSkills'
  | 'workEducation'
  | 'workCertifications'
  | 'workOpenSource'
  | 'workWriting'
  | 'resume'
  | 'library'
  | 'libraryShelf'
  | 'libraryMusic'
  | 'libraryMovies'
  | 'libraryTv'
  | 'libraryAnime'
  | 'libraryManga'
  | 'libraryBooks'
  | 'libraryDiscover'
  | 'libraryGaming'
  | 'libraryVideos'
  | 'libraryPodcasts'
  | 'libraryActivity'
  | 'me'
  | 'meNow'
  | 'meStory'
  | 'meTimeline'
  | 'meValues'
  | 'meGoals'
  | 'meGear'
  | 'mePhilosophy'
  | 'meWakatime'
  | 'meProductivity'
  | 'meStats'
  | 'meJournal'
  | 'meHealth'
  | 'meReddit'
  | 'meTwin'
  | 'meSources'
  | 'meFaq'
  | 'connect'
  | 'connectContact'
  | 'account';

export interface PageFlagMeta {
  readonly key: PageFlagKey;
  readonly path: string;
  readonly label: string;
  readonly group: 'work' | 'library' | 'me' | 'connect' | 'account';
  readonly defaultEnabled: boolean;
}

export const PAGE_FLAGS_META: readonly PageFlagMeta[] = [
  { key: 'work', path: '/work/', label: 'Work', group: 'work', defaultEnabled: true },
  { key: 'workCareer', path: '/work/career/', label: 'Career', group: 'work', defaultEnabled: true },
  { key: 'workProjects', path: '/work/projects/', label: 'Projects', group: 'work', defaultEnabled: true },
  { key: 'workSkills', path: '/work/skills/', label: 'Skills', group: 'work', defaultEnabled: true },
  { key: 'workEducation', path: '/work/education/', label: 'Education', group: 'work', defaultEnabled: true },
  {
    key: 'workCertifications',
    path: '/work/certifications/',
    label: 'Certifications',
    group: 'work',
    defaultEnabled: true,
  },
  { key: 'workOpenSource', path: '/work/open-source/', label: 'Open Source', group: 'work', defaultEnabled: true },
  { key: 'workWriting', path: '/work/blog/', label: 'Writing', group: 'work', defaultEnabled: true },
  { key: 'resume', path: '/resume/', label: 'Resume', group: 'work', defaultEnabled: true },

  { key: 'library', path: '/library/', label: 'Library', group: 'library', defaultEnabled: true },
  { key: 'libraryShelf', path: '/library/shelf/', label: 'Poster Shelf', group: 'library', defaultEnabled: true },
  { key: 'libraryMusic', path: '/library/music/', label: 'Music', group: 'library', defaultEnabled: true },
  { key: 'libraryMovies', path: '/library/movies/', label: 'Movies', group: 'library', defaultEnabled: true },
  { key: 'libraryTv', path: '/library/tv/', label: 'TV Shows', group: 'library', defaultEnabled: true },
  { key: 'libraryAnime', path: '/library/anime/', label: 'Anime', group: 'library', defaultEnabled: true },
  { key: 'libraryManga', path: '/library/manga/', label: 'Manga', group: 'library', defaultEnabled: true },
  { key: 'libraryBooks', path: '/library/books/', label: 'Books', group: 'library', defaultEnabled: true },
  { key: 'libraryDiscover', path: '/library/discover/', label: 'Discover', group: 'library', defaultEnabled: true },
  { key: 'libraryGaming', path: '/library/gaming/', label: 'Gaming', group: 'library', defaultEnabled: true },
  { key: 'libraryVideos', path: '/library/videos/', label: 'Videos', group: 'library', defaultEnabled: true },
  { key: 'libraryPodcasts', path: '/library/podcasts/', label: 'Podcasts', group: 'library', defaultEnabled: true },
  { key: 'libraryActivity', path: '/library/activity/', label: 'Activity', group: 'library', defaultEnabled: true },

  { key: 'me', path: '/me/', label: 'About', group: 'me', defaultEnabled: true },
  { key: 'meNow', path: '/me/now/', label: 'Now', group: 'me', defaultEnabled: true },
  { key: 'meStory', path: '/me/story/', label: 'Story', group: 'me', defaultEnabled: true },
  { key: 'meTimeline', path: '/me/timeline/', label: 'Timeline', group: 'me', defaultEnabled: true },
  { key: 'meValues', path: '/me/values/', label: 'Values', group: 'me', defaultEnabled: true },
  { key: 'meGoals', path: '/me/goals/', label: 'Goals', group: 'me', defaultEnabled: true },
  { key: 'meGear', path: '/me/gear/', label: 'Gear', group: 'me', defaultEnabled: true },
  { key: 'mePhilosophy', path: '/me/philosophy/', label: 'Philosophy', group: 'me', defaultEnabled: true },
  { key: 'meWakatime', path: '/me/wakatime/', label: 'Coding Activity', group: 'me', defaultEnabled: true },
  { key: 'meProductivity', path: '/me/productivity/', label: 'Productivity', group: 'me', defaultEnabled: true },
  { key: 'meStats', path: '/me/stats/', label: 'Dashboard', group: 'me', defaultEnabled: true },
  { key: 'meJournal', path: '/me/journal/', label: 'Journal', group: 'me', defaultEnabled: true },
  { key: 'meHealth', path: '/me/health/', label: 'Health', group: 'me', defaultEnabled: true },
  { key: 'meReddit', path: '/me/reddit/', label: 'Reddit', group: 'me', defaultEnabled: true },
  { key: 'meTwin', path: '/me/twin/', label: 'Digital Twin', group: 'me', defaultEnabled: true },
  { key: 'meSources', path: '/me/sources/', label: 'Sources', group: 'me', defaultEnabled: true },
  { key: 'meFaq', path: '/me/faq/', label: 'FAQ', group: 'me', defaultEnabled: true },

  { key: 'connect', path: '/connect/', label: 'Connect', group: 'connect', defaultEnabled: true },
  { key: 'connectContact', path: '/connect/contact/', label: 'Contact', group: 'connect', defaultEnabled: true },
  { key: 'account', path: '/account/', label: 'Account', group: 'account', defaultEnabled: true },
];

function envKeyFor(key: PageFlagKey): string {
  return `PUBLIC_PAGE_${key.replace(/[A-Z]/g, m => `_${m}`).toUpperCase()}`;
}

export function isPageEnabled(
  key: PageFlagKey,
  env: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {},
): boolean {
  const meta = PAGE_FLAGS_META.find(entry => entry.key === key);
  if (!meta) return false;
  const raw = env[envKeyFor(key)]?.trim().toLowerCase();
  if (raw === '0' || raw === 'false' || raw === 'off') return false;
  if (raw === '1' || raw === 'true' || raw === 'on') return true;
  return meta.defaultEnabled;
}

export function isPathEnabled(
  pathname: string,
  env: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {},
): boolean {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  // A sub-page follows the most specific flagged page above it (for example /library/music/top-artists/).
  const meta = [...PAGE_FLAGS_META]
    .filter(entry => normalized.startsWith(entry.path))
    .sort((a, b) => b.path.length - a.path.length)[0];
  if (!meta) return true;
  return isPageEnabled(meta.key, env);
}

export function enabledGroupPages(
  group: PageFlagMeta['group'],
  env: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {},
): readonly PageFlagMeta[] {
  return PAGE_FLAGS_META.filter(entry => entry.group === group && isPageEnabled(entry.key, env));
}
