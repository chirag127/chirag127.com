/**
 * Shapes of the committed feed snapshots in src/data/feeds/*.json.
 * scripts/fetch-feeds.ts writes them (daily in CI); pages only read them at build time.
 * Every field is public by the owner's choice. Keys, tokens, emails and account ids are never stored.
 */

export interface MediaItem {
  title: string;
  subtitle?: string;
  image?: string;
  url?: string;
  progress?: string;
  rating?: number;
  date?: string;
}

export interface MusicFeed {
  totalListens: number | null;
  recent: { track: string; artist: string; at: string | null }[];
  topArtistsAllTime: { artist: string; count: number }[];
  topArtistsMonth: { artist: string; count: number }[];
  topTracks: { track: string; artist: string; count: number }[];
}

export interface ShelfFeed {
  stats?: Record<string, number>;
  current: MediaItem[];
  completed: MediaItem[];
  planned: MediaItem[];
}

export interface DiscoverFeed {
  rows: { id: string; title: string; items: MediaItem[] }[];
}

export interface PodcastFeed {
  shows: {
    title: string;
    author?: string;
    image?: string;
    link?: string;
    episodes: { title: string; date: string | null; url?: string }[];
  }[];
}

export interface VideosFeed {
  total: number;
  topChannels: { name: string; count: number }[];
  recent: { title: string; url: string; channel: string; time: string }[];
}

export interface CodingWindow {
  total: string;
  dailyAverage: string;
  languages: { name: string; percent: number; text: string }[];
  editors: { name: string; percent: number; text: string }[];
  projects: { name: string; percent: number; text: string }[];
}

export interface CodingFeed {
  last7: CodingWindow | null;
  last30: CodingWindow | null;
  allTime: string | null;
}

export interface ProductivityFeed {
  character: { level: number; class: string; gold: number } | null;
  habits: { text: string; up: number; down: number }[];
  dailies: { text: string; streak: number; completed: boolean }[];
  todos: { text: string; completed: boolean }[];
  timeTracking: { hours: number; entries: number; projects: { name: string; hours: number }[] } | null;
}

export interface HealthFeed {
  totalDays: number;
  avgStepsAllTime: number;
  avgSteps30d: number;
  totalDistanceKm: number;
  range: { start: string; end: string } | null;
  last7: { date: string; steps: number }[];
  last30: { date: string; steps: number }[];
}

export interface JournalFeed {
  entries: { date: string; title: string; mood: string; energy: string; tags: string[] }[];
}

export interface RedditFeed {
  profileUrl: string;
  posts: { title: string; url: string; subreddit: string; date: string }[];
}

export interface GamesFeed {
  items: MediaItem[];
}

export type SourceState = 'live' | 'empty' | 'snapshot' | 'unavailable' | 'dropped';

export interface SourceStatus {
  id: string;
  name: string;
  feeds: string;
  auth: 'none' | 'key' | 'oauth' | 'manual';
  state: SourceState;
  rows: number;
  note: string;
  checkedAt: string;
}

export interface SourcesFeed {
  generatedAt: string;
  sources: SourceStatus[];
}
