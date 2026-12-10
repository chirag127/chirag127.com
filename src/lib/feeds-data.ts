// Typed access to the committed feed snapshots. Pages read these at build time only.
import anime from '../data/feeds/anime.json';
import books from '../data/feeds/books.json';
import coding from '../data/feeds/coding.json';
import discover from '../data/feeds/discover.json';
import games from '../data/feeds/games.json';
import health from '../data/feeds/health.json';
import journal from '../data/feeds/journal.json';
import manga from '../data/feeds/manga.json';
import movies from '../data/feeds/movies.json';
import music from '../data/feeds/music.json';
import podcasts from '../data/feeds/podcasts.json';
import productivity from '../data/feeds/productivity.json';
import reddit from '../data/feeds/reddit.json';
import sources from '../data/feeds/sources.json';
import tv from '../data/feeds/tv.json';
import videos from '../data/feeds/videos.json';
import type {
  CodingFeed,
  DiscoverFeed,
  GamesFeed,
  HealthFeed,
  JournalFeed,
  MusicFeed,
  PodcastFeed,
  ProductivityFeed,
  RedditFeed,
  ShelfFeed,
  SourcesFeed,
  VideosFeed,
} from './feed-types.ts';

export const MUSIC = music as unknown as MusicFeed;
export const ANIME = anime as unknown as ShelfFeed;
export const MANGA = manga as unknown as ShelfFeed;
export const BOOKS = books as unknown as ShelfFeed;
export const MOVIES = movies as unknown as ShelfFeed;
export const TV = tv as unknown as ShelfFeed;
export const DISCOVER = discover as unknown as DiscoverFeed;
export const PODCASTS = podcasts as unknown as PodcastFeed;
export const VIDEOS = videos as unknown as VideosFeed;
export const GAMES = games as unknown as GamesFeed;
export const CODING = coding as unknown as CodingFeed;
export const PRODUCTIVITY = productivity as unknown as ProductivityFeed;
export const HEALTH = health as unknown as HealthFeed;
export const JOURNAL = journal as unknown as JournalFeed;
export const REDDIT = reddit as unknown as RedditFeed;
export const SOURCES = sources as unknown as SourcesFeed;

export const fmtNumber = (n: number): string => n.toLocaleString('en-IN');

export function fmtDay(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
