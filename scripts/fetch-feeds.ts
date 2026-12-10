// Refreshes the public feed snapshots in src/data/feeds/*.json.
// Usage:
//   node scripts/fetch-feeds.ts                 live fetch (keys from env; missing keys keep the old snapshot)
//   node scripts/fetch-feeds.ts --seed <dir>    one-time import from old me.oriz.in public/data snapshots
// Rules (api-audit 2026-12-09): ListenBrainz replaces Last.fm and Spotify; MAL API v2 replaces Jikan;
// Open Library replaces Goodreads; Reddit is a static profile link; a failed source keeps its last snapshot.
// Only public fields are written. No key, token, email or account id ever reaches a snapshot.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  aniListItems,
  arr,
  dedupeByTitle,
  habiticaProductivity,
  healthFeed,
  malItems,
  notionJournal,
  obj,
  openLibraryItems,
  podcastsFeed,
  str,
  tmdbApiItems,
  tmdbSnapshotItems,
  togglTimeTracking,
  traktItems,
  videosFeed,
  wakatimeWindow,
  listenBrainzMusic,
} from '../src/lib/feed-normalize.ts';
import type { MediaItem, ShelfFeed, SourceStatus, SourcesFeed } from '../src/lib/feed-types.ts';

const OUT = 'src/data/feeds';
const UA = 'chirag127.com-feeds/2.0 (+https://chirag127.com/me/sources/)';
const env = process.env;
const user = (name: string) => env[name]?.trim() || 'chirag127';
const now = new Date().toISOString();
const statuses: SourceStatus[] = [];

function readOut<T>(name: string, fallback: T): T {
  const p = join(OUT, `${name}.json`);
  return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as T) : fallback;
}
function writeOut(name: string, data: unknown): void {
  writeFileSync(join(OUT, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
function status(s: Omit<SourceStatus, 'checkedAt'>): void {
  statuses.push({ ...s, checkedAt: now });
}

async function getJson(url: string, init: RequestInit = {}): Promise<unknown> {
  const res = await fetch(url, {
    ...init,
    headers: { 'User-Agent': UA, Accept: 'application/json', ...(init.headers as Record<string, string>) },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${new URL(url).host}${new URL(url).pathname}`);
  return res.json();
}

/** Runs one source; on failure logs the reason and keeps the previous snapshot. */
async function source(
  meta: Omit<SourceStatus, 'checkedAt' | 'state' | 'rows' | 'note'>,
  needs: string[],
  run: () => Promise<number>,
): Promise<void> {
  const missing = needs.filter(n => !env[n]?.trim());
  if (missing.length > 0) {
    status({
      ...meta,
      state: 'snapshot',
      rows: 0,
      note: `Not configured (${missing.join(', ')}); last snapshot kept.`,
    });
    return;
  }
  try {
    const rows = await run();
    status({ ...meta, state: rows > 0 ? 'live' : 'empty', rows, note: rows > 0 ? 'Fetched.' : 'Fetched, no items.' });
  } catch (err) {
    const note = err instanceof Error ? err.message : String(err);
    console.warn(`[feeds] ${meta.name}: ${note}; last snapshot kept`);
    status({ ...meta, state: 'unavailable', rows: 0, note: `${note}; last snapshot kept.` });
  }
}

function staticSources(): void {
  status({
    id: 'reddit',
    name: 'Reddit',
    feeds: 'Reddit page',
    auth: 'manual',
    state: 'dropped',
    rows: 0,
    note: 'Anonymous JSON API blocked since 2026; static profile link only.',
  });
  status({
    id: 'lastfm',
    name: 'Last.fm',
    feeds: 'Music',
    auth: 'key',
    state: 'dropped',
    rows: 0,
    note: 'Read API needs Pro since 2026-12-01; replaced by ListenBrainz.',
  });
  status({
    id: 'spotify',
    name: 'Spotify',
    feeds: 'Music',
    auth: 'oauth',
    state: 'dropped',
    rows: 0,
    note: 'Needs Premium and 6-monthly re-auth; replaced by ListenBrainz.',
  });
  status({
    id: 'goodreads',
    name: 'Goodreads',
    feeds: 'Books',
    auth: 'none',
    state: 'dropped',
    rows: 0,
    note: 'Shelf RSS returns 404; replaced by Open Library.',
  });
  status({
    id: 'jikan',
    name: 'Jikan',
    feeds: 'Anime, Manga',
    auth: 'none',
    state: 'dropped',
    rows: 0,
    note: 'Public API shut down 2026-10-01; MyAnimeList API v2 used directly.',
  });
  status({
    id: 'hashnode',
    name: 'Hashnode',
    feeds: 'Writing',
    auth: 'none',
    state: 'dropped',
    rows: 0,
    note: 'GraphQL moved to a paid plan; DEV and oriz.in feeds used.',
  });
  status({
    id: 'plausible',
    name: 'Plausible',
    feeds: 'Analytics',
    auth: 'key',
    state: 'dropped',
    rows: 0,
    note: 'No free hosted plan; Cloudflare Web Analytics used.',
  });
}

async function live(): Promise<void> {
  const lb = user('LISTENBRAINZ_USERNAME');
  await source(
    { id: 'listenbrainz', name: 'ListenBrainz', feeds: 'Music, Now, Dashboard', auth: 'none' },
    [],
    async () => {
      const base = `https://api.listenbrainz.org/1`;
      const [recent, all, month, recs, count] = await Promise.all([
        getJson(`${base}/user/${lb}/listens?count=50`),
        getJson(`${base}/stats/user/${lb}/artists?count=50&range=all_time`),
        getJson(`${base}/stats/user/${lb}/artists?count=25&range=month`).catch(() => ({})),
        getJson(`${base}/stats/user/${lb}/recordings?count=50&range=all_time`).catch(() => ({})),
        getJson(`${base}/user/${lb}/listen-count`).catch(() => ({})),
      ]);
      const music = listenBrainzMusic(recent, all, month, recs, count);
      writeOut('music', music);
      return music.recent.length + music.topArtistsAllTime.length;
    },
  );

  const al = user('ANILIST_USERNAME');
  await source({ id: 'anilist', name: 'AniList', feeds: 'Anime, Manga, Shelf', auth: 'none' }, [], async () => {
    const query = `query($u:String,$t:MediaType){MediaListCollection(userName:$u,type:$t){lists{status entries{score progress media{id episodes chapters title{romaji english} coverImage{medium large}}}}}}`;
    let rows = 0;
    for (const [type, kind] of [
      ['ANIME', 'anime'],
      ['MANGA', 'manga'],
    ] as const) {
      const body = obj(
        await getJson('https://graphql.anilist.co', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, variables: { u: al, t: type } }),
        }),
      );
      const lists = arr(obj(obj(body.data).MediaListCollection).lists);
      const by = (s: string) =>
        aniListItems(
          lists.filter(l => str(obj(l).status) === s).flatMap(l => arr(obj(l).entries)),
          kind,
        );
      const prev = readOut<ShelfFeed>(kind, { current: [], completed: [], planned: [] });
      const next: ShelfFeed = {
        ...prev,
        current: dedupeByTitle([...by('CURRENT'), ...prev.current]),
        completed: dedupeByTitle([...by('COMPLETED'), ...prev.completed]),
        planned: dedupeByTitle([...by('PLANNING'), ...prev.planned]),
      };
      rows += next.current.length + next.completed.length + next.planned.length;
      writeOut(kind, next);
    }
    return rows;
  });

  await source(
    { id: 'myanimelist', name: 'MyAnimeList API v2', feeds: 'Anime, Manga', auth: 'key' },
    ['MAL_CLIENT_ID'],
    async () => {
      const mal = user('MAL_USERNAME');
      let rows = 0;
      for (const kind of ['anime', 'manga'] as const) {
        const fields = kind === 'anime' ? 'list_status,num_episodes' : 'list_status,num_chapters';
        const data = obj(
          await getJson(`https://api.myanimelist.net/v2/users/${mal}/${kind}list?limit=200&fields=${fields}`, {
            headers: { 'X-MAL-CLIENT-ID': env.MAL_CLIENT_ID ?? '' },
          }),
        );
        const list = arr(data.data);
        const pick = (s: string[]) =>
          malItems(
            list.filter(e => s.includes(str(obj(obj(e).list_status).status))),
            kind,
          );
        const prev = readOut<ShelfFeed>(kind, { current: [], completed: [], planned: [] });
        const next: ShelfFeed = {
          ...prev,
          current: dedupeByTitle([...prev.current, ...pick(['watching', 'reading'])]),
          completed: dedupeByTitle([...prev.completed, ...pick(['completed'])]),
          planned: dedupeByTitle([...prev.planned, ...pick(['plan_to_watch', 'plan_to_read'])]),
        };
        rows += list.length;
        writeOut(kind, next);
      }
      return rows;
    },
  );

  await source({ id: 'tmdb', name: 'TMDB', feeds: 'Discover', auth: 'key' }, ['TMDB_READ_ACCESS_TOKEN'], async () => {
    const h = { headers: { Authorization: `Bearer ${env.TMDB_READ_ACCESS_TOKEN ?? ''}` } };
    const rows: [string, string, string, 'movie' | 'tv'][] = [
      ['now-playing', 'Now playing in cinemas', 'movie/now_playing', 'movie'],
      ['trending-movies', 'Trending films this week', 'trending/movie/week', 'movie'],
      ['trending-tv', 'Trending TV this week', 'trending/tv/week', 'tv'],
      ['top-rated-movies', 'Top rated films', 'movie/top_rated', 'movie'],
      ['on-the-air', 'TV on the air', 'tv/on_the_air', 'tv'],
      ['popular-movies', 'Popular films', 'movie/popular', 'movie'],
    ];
    const out = [];
    for (const [id, title, path, type] of rows) {
      const data = obj(await getJson(`https://api.themoviedb.org/3/${path}?language=en-US&region=IN`, h));
      out.push({ id, title, items: tmdbApiItems(data.results, type).slice(0, 20) });
    }
    writeOut('discover', { rows: out });
    return out.reduce((n, r) => n + r.items.length, 0);
  });

  await source(
    { id: 'trakt', name: 'Trakt', feeds: 'Movies, TV, Activity', auth: 'key' },
    ['TRAKT_CLIENT_ID'],
    async () => {
      const u = user('TRAKT_USERNAME');
      const h = {
        headers: {
          'trakt-api-version': '2',
          'trakt-api-key': env.TRAKT_CLIENT_ID ?? '',
          'Content-Type': 'application/json',
        },
      };
      const [movies, shows, watchlist] = await Promise.all([
        getJson(`https://api.trakt.tv/users/${u}/history/movies?limit=100`, h),
        getJson(`https://api.trakt.tv/users/${u}/history/shows?limit=100`, h),
        getJson(`https://api.trakt.tv/users/${u}/watchlist/movies`, h).catch(() => []),
      ]);
      const prevM = readOut<ShelfFeed>('movies', { current: [], completed: [], planned: [] });
      const prevT = readOut<ShelfFeed>('tv', { current: [], completed: [], planned: [] });
      const m: ShelfFeed = {
        ...prevM,
        completed: traktItems(movies, 'movie'),
        planned: traktItems(watchlist, 'movie'),
      };
      const t: ShelfFeed = {
        ...prevT,
        current: traktItems(shows, 'show').slice(0, 12),
        completed: traktItems(shows, 'show'),
      };
      writeOut('movies', m);
      writeOut('tv', t);
      return m.completed.length + t.completed.length;
    },
  );

  await source({ id: 'openlibrary', name: 'Open Library', feeds: 'Books', auth: 'none' }, [], async () => {
    const u = user('OL_USERNAME');
    const shelf = async (s: string) =>
      openLibraryItems(await getJson(`https://openlibrary.org/people/${u}/books/${s}.json`));
    const [current, completed, planned] = [
      await shelf('currently-reading'),
      await shelf('already-read'),
      await shelf('want-to-read'),
    ];
    const prev = readOut<ShelfFeed>('books', { current: [], completed: [], planned: [] });
    const next: ShelfFeed = {
      ...prev,
      current: dedupeByTitle([...current, ...prev.current]),
      completed: dedupeByTitle([...completed, ...prev.completed]),
      planned: dedupeByTitle([...planned, ...prev.planned]),
    };
    writeOut('books', next);
    return current.length + completed.length + planned.length;
  });

  await source(
    { id: 'podcasts', name: 'Podcast RSS (iTunes lookup)', feeds: 'Podcasts', auth: 'none' },
    [],
    async () => {
      const prev = readOut<{ shows: { title: string; link?: string }[] }>('podcasts', { shows: [] });
      const shows = [];
      for (const show of prev.shows) {
        const data = obj(
          await getJson(`https://itunes.apple.com/search?media=podcast&limit=1&term=${encodeURIComponent(show.title)}`),
        );
        const hit = obj(arr(data.results)[0]);
        const feedUrl = str(hit.feedUrl);
        let episodes: { title: string; date: string; url: string }[] = [];
        if (feedUrl.startsWith('https://')) {
          const xml = await (
            await fetch(feedUrl, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20_000) })
          ).text();
          episodes = [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].slice(0, 3).map(m => ({
            title: (m[0].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/)?.[1] ?? '').trim(),
            date: m[0].match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? '',
            url: (m[0].match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? '').trim(),
          }));
        }
        shows.push({
          title: show.title,
          artist: str(hit.artistName),
          image: str(hit.artworkUrl600),
          link: str(hit.collectionViewUrl) || show.link,
          episodes,
        });
      }
      const feed = podcastsFeed(shows);
      writeOut('podcasts', feed);
      return feed.shows.length;
    },
  );

  await source(
    { id: 'habitica', name: 'Habitica', feeds: 'Productivity, Now', auth: 'key' },
    ['HABITICA_USER_ID', 'HABITICA_API_TOKEN'],
    async () => {
      const h = {
        headers: {
          'x-api-user': env.HABITICA_USER_ID ?? '',
          'x-api-key': env.HABITICA_API_TOKEN ?? '',
          'x-client': `${env.HABITICA_USER_ID ?? ''}-chirag127com`,
        },
      };
      const [tasks, me] = await Promise.all([
        getJson('https://habitica.com/api/v3/tasks/user', h),
        getJson('https://habitica.com/api/v3/user?userFields=stats', h),
      ]);
      const list = arr(obj(tasks).data);
      const of = (t: string) => list.filter(x => str(obj(x).type) === t);
      const prev = readOut<{ timeTracking: unknown }>('productivity', { timeTracking: null });
      const feed = {
        ...habiticaProductivity(of('habit'), of('daily'), of('todo'), obj(me).data),
        timeTracking: prev.timeTracking,
      };
      writeOut('productivity', feed);
      return list.length;
    },
  );

  await source(
    { id: 'toggl', name: 'Toggl Track', feeds: 'Productivity', auth: 'key' },
    ['TOGGL_API_TOKEN'],
    async () => {
      const end = new Date();
      const start = new Date(end.getTime() - 30 * 86_400_000);
      const auth = Buffer.from(`${env.TOGGL_API_TOKEN ?? ''}:api_token`).toString('base64');
      const entries = await getJson(
        `https://api.track.toggl.com/api/v9/me/time_entries?start_date=${start.toISOString()}&end_date=${end.toISOString()}`,
        { headers: { Authorization: `Basic ${auth}` } },
      );
      const prev = readOut<Record<string, unknown>>('productivity', {});
      const timeTracking = togglTimeTracking(entries);
      writeOut('productivity', { ...prev, timeTracking: timeTracking ?? prev.timeTracking ?? null });
      return arr(entries).length;
    },
  );

  await source(
    { id: 'wakatime', name: 'WakaTime', feeds: 'Coding activity, Dashboard', auth: 'key' },
    ['WAKATIME_API_KEY'],
    async () => {
      const h = { headers: { Authorization: `Basic ${Buffer.from(env.WAKATIME_API_KEY ?? '').toString('base64')}` } };
      const [d7, d30, all] = await Promise.all([
        getJson('https://wakatime.com/api/v1/users/current/stats/last_7_days', h),
        getJson('https://wakatime.com/api/v1/users/current/stats/last_30_days', h),
        getJson('https://wakatime.com/api/v1/users/current/all_time_since_today', h).catch(() => ({})),
      ]);
      const feed = {
        last7: wakatimeWindow(d7),
        last30: wakatimeWindow(d30),
        allTime: str(obj(obj(all).data).text) || null,
      };
      writeOut('coding', feed);
      return feed.last7 ? feed.last7.languages.length : 0;
    },
  );

  await source(
    { id: 'notion', name: 'Notion', feeds: 'Journal', auth: 'key' },
    ['NOTION_TOKEN', 'NOTION_JOURNAL_DB_ID'],
    async () => {
      const h = {
        Authorization: `Bearer ${env.NOTION_TOKEN ?? ''}`,
        'Notion-Version': '2026-12-01',
        'Content-Type': 'application/json',
      };
      const db = obj(
        await getJson(`https://api.notion.com/v1/databases/${env.NOTION_JOURNAL_DB_ID ?? ''}`, { headers: h }),
      );
      const dsId = str(obj(arr(db.data_sources)[0]).id);
      if (!dsId) throw new Error('Journal database has no data source');
      const body = { page_size: 50, sorts: [{ timestamp: 'created_time', direction: 'descending' }] };
      const data = obj(
        await getJson(`https://api.notion.com/v1/data_sources/${dsId}/query`, {
          method: 'POST',
          headers: h,
          body: JSON.stringify(body),
        }),
      );
      const prop = (p: unknown) => obj(p);
      const rows = arr(data.results).map(r => {
        const props = obj(obj(r).properties);
        const find = (...names: string[]) => names.map(n => prop(props[n])).find(p => Object.keys(p).length > 0) ?? {};
        const title = arr(find('Name', 'Title').title)
          .map(t => str(obj(t).plain_text))
          .join('');
        return {
          date: str(obj(find('Date').date).start) || str(obj(r).created_time).slice(0, 10),
          title,
          mood: str(obj(find('Mood').select).name),
          energy: str(obj(find('Energy').select).name),
          tags: arr(find('Tags').multi_select).map(t => str(obj(t).name)),
        };
      });
      const feed = notionJournal(rows);
      writeOut('journal', feed);
      return feed.entries.length;
    },
  );
}

function seed(dir: string): void {
  const read = (name: string): unknown => {
    const p = join(dir, `${name}.json`);
    return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : [];
  };
  const shelf = (
    current: MediaItem[],
    completed: MediaItem[],
    planned: MediaItem[],
    stats?: Record<string, number>,
  ): ShelfFeed => ({
    ...(stats ? { stats } : {}),
    current: dedupeByTitle(current),
    completed: dedupeByTitle(completed),
    planned: dedupeByTitle(planned),
  });
  writeOut('music', listenBrainzMusic(read('lb-recent'), read('lb-stats-all'), read('lb-stats-month'), {}, {}));
  const aniStats = obj(obj(obj(read('anilist-stats')).statistics).anime);
  writeOut(
    'anime',
    shelf(
      aniListItems(read('anilist-anime-watching')),
      [...aniListItems(read('anilist-anime-completed')), ...malItems(read('mal-anime-completed'))],
      aniListItems(read('anilist-anime-plan')),
      {
        count: Number(aniStats.count ?? 0),
        episodes: Number(aniStats.episodesWatched ?? 0),
        minutes: Number(aniStats.minutesWatched ?? 0),
      },
    ),
  );
  writeOut(
    'manga',
    shelf(
      aniListItems(read('anilist-manga-current'), 'manga'),
      aniListItems(read('anilist-manga-completed'), 'manga'),
      [],
    ),
  );
  const books = (name: string) =>
    arr(read(name))
      .map(b => ({
        title: str(obj(obj(b).book).title) || str(obj(b).title),
        image: str(obj(obj(obj(b).book).image).url) || undefined,
      }))
      .filter(b => b.title);
  writeOut('books', shelf(books('hardcover-reading'), books('hardcover-read'), books('hardcover-want')));
  writeOut('movies', shelf([], [], []));
  writeOut('tv', shelf([], [], []));
  writeOut('discover', {
    rows: [
      ['now-playing', 'Now playing in cinemas', 'tmdb-now-playing'],
      ['trending-movies', 'Trending films this week', 'tmdb-trending-movies'],
      ['trending-tv', 'Trending TV this week', 'tmdb-trending-tv'],
      ['top-rated-movies', 'Top rated films', 'tmdb-top-rated-movies'],
      ['on-the-air', 'TV on the air', 'tmdb-on-the-air'],
      ['popular-movies', 'Popular films', 'tmdb-popular-movies'],
    ].map(([id, title, file]) => ({ id, title, items: tmdbSnapshotItems(read(file as string)).slice(0, 20) })),
  });
  writeOut('podcasts', podcastsFeed(read('podcasts-enriched')));
  writeOut('videos', videosFeed(read('youtube-stats'), read('youtube-recent')));
  writeOut('games', { items: [] });
  writeOut('coding', {
    last7: wakatimeWindow(read('wakatime-stats-7d')),
    last30: wakatimeWindow(read('wakatime-stats-30d')),
    allTime: null,
  });
  writeOut('productivity', {
    ...habiticaProductivity(read('habitica-habits'), read('habitica-dailies'), read('habitica-todos')),
    timeTracking: null,
  });
  writeOut('health', healthFeed(read('fit-daily')));
  writeOut('journal', notionJournal(read('notion-journal')));
  writeOut('reddit', { profileUrl: 'https://www.reddit.com/user/chirag127/', posts: [] });
  status({
    id: 'seed',
    name: 'me.oriz.in snapshot import',
    feeds: 'All feeds',
    auth: 'none',
    state: 'snapshot',
    rows: 0,
    note: 'Seeded from the last public me.oriz.in snapshots on GitHub.',
  });
}

mkdirSync(OUT, { recursive: true });
const seedIndex = process.argv.indexOf('--seed');
if (seedIndex > -1) {
  const dir = process.argv[seedIndex + 1];
  if (!dir) throw new Error('--seed needs a folder');
  seed(dir);
} else {
  await live();
}
staticSources();
const previous = readOut<SourcesFeed>('sources', { generatedAt: now, sources: [] });
const merged = new Map(previous.sources.map(s => [s.id, s]));
for (const s of statuses) merged.set(s.id, s);
writeOut('sources', { generatedAt: now, sources: [...merged.values()].sort((a, b) => a.name.localeCompare(b.name)) });
console.log(`feeds written to ${OUT}: ${statuses.map(s => `${s.id}=${s.state}`).join(', ')}`);
