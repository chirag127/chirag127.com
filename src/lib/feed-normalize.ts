/**
 * Pure normalizers from upstream API payloads to the public feed shapes in feed-types.ts.
 * Used by scripts/fetch-feeds.ts (daily refresh) and covered by tests/unit/feed-normalize.test.ts.
 * Only public fields are kept: titles, covers, counts and dates. No emails, ids of accounts, tokens or notes.
 */
import type {
  CodingWindow,
  HealthFeed,
  JournalFeed,
  MediaItem,
  MusicFeed,
  PodcastFeed,
  ProductivityFeed,
  VideosFeed,
} from './feed-types.ts';

type Rec = Record<string, unknown>;

export const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
export const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
export const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export const obj = (v: unknown): Rec => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Rec) : {});
export const httpsUrl = (v: unknown): string | undefined => {
  const s = str(v).replace(/&#038;|&amp;/g, '&');
  return /^https:\/\/[^\s"'<>]+$/.test(s) ? s : undefined;
};

/** ListenBrainz wraps most responses in { payload }; snapshots may already be unwrapped. */
function payload(v: unknown): Rec {
  const o = obj(v);
  return o.payload ? obj(o.payload) : o;
}

function isoFromSeconds(v: unknown): string | null {
  const n = num(v);
  return n > 0 ? new Date(n * 1000).toISOString() : null;
}

export function isoDate(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function dedupeByTitle(items: MediaItem[]): MediaItem[] {
  const seen = new Set<string>();
  return items.filter(item => {
    const key = item.title.toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function listenBrainzMusic(
  recent: unknown,
  statsAll: unknown,
  statsMonth: unknown,
  recordings: unknown,
  listenCount: unknown = null,
): MusicFeed {
  const listens = Array.isArray(recent) ? recent : arr(payload(recent).listens);
  const artists = (v: unknown) =>
    arr(payload(v).artists)
      .map(a => ({ artist: str(obj(a).artist_name), count: num(obj(a).listen_count) }))
      .filter(a => a.artist);
  return {
    totalListens: num(payload(listenCount).count) || null,
    recent: listens
      .map(l => {
        const meta = obj(obj(l).track_metadata);
        return { track: str(meta.track_name), artist: str(meta.artist_name), at: isoFromSeconds(obj(l).listened_at) };
      })
      .filter(l => l.track)
      .slice(0, 50),
    topArtistsAllTime: artists(statsAll).slice(0, 50),
    topArtistsMonth: artists(statsMonth).slice(0, 25),
    topTracks: arr(payload(recordings).recordings)
      .map(r => ({
        track: str(obj(r).track_name),
        artist: str(obj(r).artist_name),
        count: num(obj(r).listen_count),
      }))
      .filter(r => r.track)
      .slice(0, 50),
  };
}

export function aniListItems(entries: unknown, kind: 'anime' | 'manga' = 'anime'): MediaItem[] {
  return arr(entries)
    .map(e => {
      const media = obj(obj(e).media);
      const title = obj(media.title);
      const cover = obj(media.coverImage);
      const total = num(media.episodes) || num(media.chapters);
      const score = num(obj(e).score);
      const id = num(media.id);
      return {
        title: str(title.english) || str(title.romaji),
        image: httpsUrl(cover.large) ?? httpsUrl(cover.medium),
        url: id ? `https://anilist.co/${kind}/${id}` : undefined,
        progress: `${num(obj(e).progress)} / ${total || '?'}`,
        ...(score > 0 ? { rating: score } : {}),
      } satisfies MediaItem;
    })
    .filter(i => i.title);
}

export function malItems(entries: unknown, kind: 'anime' | 'manga' = 'anime'): MediaItem[] {
  return arr(entries)
    .map(e => {
      const node = obj(obj(e).node);
      const status = obj(obj(e).list_status);
      const pic = obj(node.main_picture);
      const id = num(node.id);
      const done = kind === 'anime' ? num(status.num_episodes_watched) : num(status.num_chapters_read);
      const total = kind === 'anime' ? num(node.num_episodes) : num(node.num_chapters);
      const score = num(status.score);
      return {
        title: str(node.title),
        image: httpsUrl(pic.large) ?? httpsUrl(pic.medium),
        url: id ? `https://myanimelist.net/${kind}/${id}` : undefined,
        progress: `${done} / ${total || '?'}`,
        ...(score > 0 ? { rating: score } : {}),
      } satisfies MediaItem;
    })
    .filter(i => i.title);
}

/** Rows already normalized by the old me.oriz.in pipeline: { title, poster, type, tmdb_id, rating, release }. */
export function tmdbSnapshotItems(rows: unknown): MediaItem[] {
  return arr(rows)
    .map(r => {
      const o = obj(r);
      const type = str(o.type) === 'tv' ? 'tv' : 'movie';
      const id = num(o.tmdb_id) || num(o.id);
      const year = str(o.release).slice(0, 4);
      return {
        title: str(o.title),
        subtitle: [year, type === 'tv' ? 'TV' : 'Film'].filter(Boolean).join(' · '),
        image: httpsUrl(o.poster),
        url: id ? `https://www.themoviedb.org/${type}/${id}` : undefined,
        ...(num(o.rating) > 0 ? { rating: Math.round(num(o.rating) * 10) / 10 } : {}),
      } satisfies MediaItem;
    })
    .filter(i => i.title);
}

/** Raw TMDB v3 list results. */
export function tmdbApiItems(results: unknown, type: 'movie' | 'tv'): MediaItem[] {
  return tmdbSnapshotItems(
    arr(results).map(r => {
      const o = obj(r);
      const poster = str(o.poster_path);
      return {
        title: str(o.title) || str(o.name),
        type,
        tmdb_id: num(o.id),
        rating: num(o.vote_average),
        release: str(o.release_date) || str(o.first_air_date),
        poster: poster ? `https://image.tmdb.org/t/p/w342${poster}` : '',
      };
    }),
  );
}

/** Trakt /users/{id}/history/{movies|shows} or /watchlist entries. */
export function traktItems(entries: unknown, type: 'movie' | 'show'): MediaItem[] {
  return dedupeByTitle(
    arr(entries)
      .map(e => {
        const item = obj(obj(e)[type]);
        const ids = obj(item.ids);
        const slug = str(ids.slug);
        return {
          title: str(item.title),
          subtitle: num(item.year) ? String(num(item.year)) : undefined,
          url: slug ? `https://trakt.tv/${type === 'movie' ? 'movies' : 'shows'}/${slug}` : undefined,
          date: isoDate(obj(e).watched_at) ?? isoDate(obj(e).listed_at) ?? undefined,
        } satisfies MediaItem;
      })
      .filter(i => i.title),
  );
}

/** Open Library reading log: /people/{user}/books/{shelf}.json */
export function openLibraryItems(log: unknown): MediaItem[] {
  return arr(obj(log).reading_log_entries)
    .map(e => {
      const work = obj(obj(e).work);
      const cover = num(work.cover_id);
      const key = str(work.key);
      return {
        title: str(work.title),
        subtitle: arr(work.author_names).map(str).filter(Boolean).join(', ') || undefined,
        image: cover ? `https://covers.openlibrary.org/b/id/${cover}-M.jpg` : undefined,
        url: key.startsWith('/') ? `https://openlibrary.org${key}` : undefined,
      } satisfies MediaItem;
    })
    .filter(i => i.title);
}

export function podcastsFeed(enriched: unknown): PodcastFeed {
  return {
    shows: arr(enriched)
      .map(s => {
        const o = obj(s);
        return {
          title: str(o.title),
          author: str(o.artist) || undefined,
          image: httpsUrl(o.image),
          link: httpsUrl(o.link),
          episodes: arr(o.episodes)
            .map(ep => ({
              title: str(obj(ep).title),
              date: isoDate(obj(ep).date),
              url: httpsUrl(obj(ep).url),
            }))
            .filter(ep => ep.title)
            .slice(0, 3),
        };
      })
      .filter(s => s.title),
  };
}

export function videosFeed(stats: unknown, recent: unknown, limit = 60): VideosFeed {
  const s = obj(stats);
  return {
    total: num(s.total),
    topChannels: arr(s.top_channels)
      .map(c => ({ name: str(obj(c).name), count: num(obj(c).count) }))
      .filter(c => c.name)
      .slice(0, 20),
    recent: arr(recent)
      .map(v => ({
        title: str(obj(v).title),
        url: httpsUrl(obj(v).url) ?? '',
        channel: str(obj(v).channel),
        time: str(obj(v).time),
      }))
      .filter(v => v.title && v.url.startsWith('https://www.youtube.com/'))
      .slice(0, limit),
  };
}

/** Google Fit daily summary. Heart rate and calories are dropped; only steps and distance stay public. */
export function healthFeed(fit: unknown): HealthFeed {
  const f = obj(fit);
  const range = obj(f.date_range);
  const days = (v: unknown) =>
    arr(v)
      .map(d => ({ date: str(obj(d).date), steps: num(obj(d).steps) }))
      .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d.date));
  return {
    totalDays: num(f.total_days),
    avgStepsAllTime: Math.round(num(f.avg_steps_all_time)),
    avgSteps30d: Math.round(num(f.avg_steps_last_30d)),
    totalDistanceKm: Math.round(num(f.total_distance_km) * 10) / 10,
    range: str(range.start) && str(range.end) ? { start: str(range.start), end: str(range.end) } : null,
    last7: days(f.last_7_days),
    last30: days(f.last_30_days),
  };
}

const cleanTask = (t: unknown) => str(t).replace(/\s*>>\s*/g, ': ');
const placeholderTask = (t: string) => /click here to edit|add a task to habitica|join habitica/i.test(t);

/** Habitica task lists. Only the task text and counters are kept, never the account object. */
export function habiticaProductivity(
  habits: unknown,
  dailies: unknown,
  todos: unknown,
  user: unknown = null,
): Omit<ProductivityFeed, 'timeTracking'> {
  const stats = obj(obj(user).stats);
  return {
    character: num(stats.lvl)
      ? { level: num(stats.lvl), class: str(stats.class), gold: Math.floor(num(stats.gp)) }
      : null,
    habits: arr(habits)
      .map(h => ({ text: cleanTask(obj(h).text), up: num(obj(h).counterUp), down: num(obj(h).counterDown) }))
      .filter(h => h.text && !placeholderTask(h.text)),
    dailies: arr(dailies)
      .map(d => ({ text: cleanTask(obj(d).text), streak: num(obj(d).streak), completed: obj(d).completed === true }))
      .filter(d => d.text && !placeholderTask(d.text)),
    todos: arr(todos)
      .map(t => ({ text: cleanTask(obj(t).text), completed: obj(t).completed === true }))
      .filter(t => t.text && !placeholderTask(t.text)),
  };
}

/** Toggl /me/time_entries. Descriptions are dropped; only totals stay. */
export function togglTimeTracking(entries: unknown): ProductivityFeed['timeTracking'] {
  const list = arr(entries).filter(e => num(obj(e).duration) > 0);
  if (list.length === 0) return null;
  const seconds = list.reduce<number>((n, e) => n + num(obj(e).duration), 0);
  return { hours: Math.round((seconds / 3600) * 10) / 10, entries: list.length, projects: [] };
}

/** Notion journal rows. Notes and page URLs are dropped. */
export function notionJournal(entries: unknown): JournalFeed {
  return {
    entries: arr(entries)
      .map(e => ({
        date: str(obj(e).date),
        title: str(obj(e).title),
        mood: str(obj(e).mood),
        energy: str(obj(e).energy),
        tags: arr(obj(e).tags).map(str).filter(Boolean),
      }))
      .filter(e => /^\d{4}-\d{2}-\d{2}/.test(e.date))
      .sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export function wakatimeWindow(data: unknown): CodingWindow | null {
  const d = obj(obj(data).data ?? data);
  if (num(d.total_seconds) <= 0) return null;
  const list = (v: unknown) =>
    arr(v)
      .map(x => ({ name: str(obj(x).name), percent: num(obj(x).percent), text: str(obj(x).text) }))
      .filter(x => x.name)
      .slice(0, 8);
  return {
    total: str(d.human_readable_total) || str(d.human_readable),
    dailyAverage: str(d.human_readable_daily_average) || str(d.daily_average),
    languages: list(d.languages),
    editors: list(d.editors),
    projects: list(d.projects),
  };
}
