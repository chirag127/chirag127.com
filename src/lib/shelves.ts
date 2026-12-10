// Library shelves that share one page template: an overview and one page per list.
import type { PageFlagKey } from '../data/page-flags.ts';
import type { ShelfFeed } from './feed-types.ts';
import { ANIME, BOOKS, MANGA, MOVIES, TV } from './feeds-data.ts';

export type ShelfId = 'movies' | 'tv' | 'anime' | 'manga' | 'books';
export type ListKey = 'current' | 'completed' | 'planned';

export interface ShelfList {
  readonly slug: string;
  readonly label: string;
  readonly key: ListKey;
}

export interface Shelf {
  readonly id: ShelfId;
  readonly label: string;
  readonly flag: PageFlagKey;
  readonly intro: string;
  readonly source: string;
  readonly currentLabel: string;
  readonly feed: ShelfFeed;
  readonly lists: readonly ShelfList[];
}

export const SHELVES: readonly Shelf[] = [
  {
    id: 'movies',
    label: 'Movies',
    flag: 'libraryMovies',
    intro: 'Films I have watched and want to watch.',
    source: 'Trakt',
    currentLabel: 'Recently watched',
    feed: MOVIES,
    lists: [
      { slug: 'watched', label: 'Watched', key: 'completed' },
      { slug: 'watchlist', label: 'Watchlist', key: 'planned' },
    ],
  },
  {
    id: 'tv',
    label: 'TV Shows',
    flag: 'libraryTv',
    intro: 'Series I am watching and have finished.',
    source: 'Trakt',
    currentLabel: 'Watching now',
    feed: TV,
    lists: [
      { slug: 'watching', label: 'Watching', key: 'current' },
      { slug: 'completed', label: 'Completed', key: 'completed' },
    ],
  },
  {
    id: 'anime',
    label: 'Anime',
    flag: 'libraryAnime',
    intro: 'Anime I am watching, have finished and plan to watch.',
    source: 'AniList and MyAnimeList',
    currentLabel: 'Currently watching',
    feed: ANIME,
    lists: [
      { slug: 'completed', label: 'Completed', key: 'completed' },
      { slug: 'plan-to-watch', label: 'Plan to watch', key: 'planned' },
    ],
  },
  {
    id: 'manga',
    label: 'Manga',
    flag: 'libraryManga',
    intro: 'Manga I am reading, have finished and plan to read.',
    source: 'AniList and MyAnimeList',
    currentLabel: 'Currently reading',
    feed: MANGA,
    lists: [
      { slug: 'completed', label: 'Completed', key: 'completed' },
      { slug: 'plan-to-read', label: 'Plan to read', key: 'planned' },
    ],
  },
  {
    id: 'books',
    label: 'Books',
    flag: 'libraryBooks',
    intro: 'Books I am reading, have read and want to read.',
    source: 'Open Library and Hardcover',
    currentLabel: 'Currently reading',
    feed: BOOKS,
    lists: [
      { slug: 'reading', label: 'Reading', key: 'current' },
      { slug: 'read', label: 'Read', key: 'completed' },
      { slug: 'want-to-read', label: 'Want to read', key: 'planned' },
    ],
  },
];

export const shelfCount = (s: Shelf): number => s.feed.current.length + s.feed.completed.length + s.feed.planned.length;
