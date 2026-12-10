import { describe, expect, it } from 'vitest';
import {
  aniListItems,
  habiticaProductivity,
  healthFeed,
  httpsUrl,
  listenBrainzMusic,
  malItems,
  notionJournal,
  openLibraryItems,
  tmdbApiItems,
  togglTimeTracking,
  videosFeed,
  wakatimeWindow,
} from '../../src/lib/feed-normalize.ts';

describe('feed normalizers', () => {
  it('reads ListenBrainz listens and stats, wrapped or not', () => {
    const recent = {
      payload: { listens: [{ listened_at: 1765000000, track_metadata: { track_name: 'Song', artist_name: 'Band' } }] },
    };
    const stats = { payload: { artists: [{ artist_name: 'Band', listen_count: 9 }] } };
    const m = listenBrainzMusic(recent, stats, {}, {}, { payload: { count: 42 } });
    expect(m.recent[0]).toEqual({ track: 'Song', artist: 'Band', at: new Date(1765000000 * 1000).toISOString() });
    expect(m.topArtistsAllTime).toEqual([{ artist: 'Band', count: 9 }]);
    expect(m.totalListens).toBe(42);
  });

  it('maps AniList and MAL entries to media items', () => {
    const a = aniListItems([
      {
        score: 9,
        progress: 3,
        media: { id: 7, episodes: 12, title: { romaji: 'R', english: 'E' }, coverImage: { large: 'https://x/c.jpg' } },
      },
    ]);
    expect(a[0]).toMatchObject({ title: 'E', url: 'https://anilist.co/anime/7', progress: '3 / 12', rating: 9 });
    const m = malItems([
      {
        node: { id: 1, title: 'Death Note', num_episodes: 37, main_picture: { medium: 'https://m/1.jpg' } },
        list_status: { score: 10, num_episodes_watched: 37 },
      },
    ]);
    expect(m[0]).toMatchObject({ title: 'Death Note', url: 'https://myanimelist.net/anime/1', rating: 10 });
  });

  it('maps TMDB and Open Library results', () => {
    const t = tmdbApiItems(
      [{ id: 5, title: 'Film', vote_average: 7.46, release_date: '2026-01-02', poster_path: '/p.jpg' }],
      'movie',
    );
    expect(t[0]).toMatchObject({
      title: 'Film',
      url: 'https://www.themoviedb.org/movie/5',
      rating: 7.5,
      image: 'https://image.tmdb.org/t/p/w342/p.jpg',
    });
    const o = openLibraryItems({
      reading_log_entries: [{ work: { title: 'Code', key: '/works/OL1W', cover_id: 3, author_names: ['Petzold'] } }],
    });
    expect(o[0]).toMatchObject({ title: 'Code', subtitle: 'Petzold', url: 'https://openlibrary.org/works/OL1W' });
  });

  it('drops private health fields and Habitica placeholders', () => {
    const h = healthFeed({
      total_days: 2,
      last_7_days: [{ date: '2026-07-02', steps: 10, calories: 1900, heart_rate_avg: 70 }],
      last_30_days: [],
    });
    expect(JSON.stringify(h)).not.toMatch(/calorie|heart/);
    const p = habiticaProductivity(
      [
        { text: 'Click here to edit this into a bad habit', counterUp: 1 },
        { text: 'Read >> 10 pages', counterUp: 2, counterDown: 0 },
      ],
      [],
      [],
    );
    expect(p.habits).toEqual([{ text: 'Read: 10 pages', up: 2, down: 0 }]);
  });

  it('keeps journal metadata only, newest first', () => {
    const j = notionJournal([
      { date: '2021-05-30', title: 'Old', notes: 'secret', url: 'https://notion' },
      { date: '2026-10-10', title: 'New', tags: ['Daily'] },
    ]);
    expect(j.entries.map(e => e.title)).toEqual(['New', 'Old']);
    expect(JSON.stringify(j)).not.toMatch(/secret|notion/);
  });

  it('summarises Toggl, WakaTime and YouTube', () => {
    expect(togglTimeTracking([{ duration: 3600, description: 'private' }, { duration: -1 }])).toEqual({
      hours: 1,
      entries: 1,
      projects: [],
    });
    expect(togglTimeTracking([])).toBeNull();
    expect(wakatimeWindow({ total_seconds: 0 })).toBeNull();
    expect(
      wakatimeWindow({
        data: {
          total_seconds: 60,
          human_readable_total: '1 min',
          languages: [{ name: 'TS', percent: 100, text: '1 min' }],
        },
      })?.languages[0]?.name,
    ).toBe('TS');
    const v = videosFeed({ total: 2, top_channels: [{ name: 'A', count: 2 }] }, [
      { title: 'x', url: 'https://www.youtube.com/watch?v=1', channel: 'A', time: 'Jul 1' },
      { title: 'bad', url: 'javascript:1' },
    ]);
    expect(v.recent).toHaveLength(1);
  });

  it('accepts only https URLs', () => {
    expect(httpsUrl('https://a.b/c?x=1&#038;y=2')).toBe('https://a.b/c?x=1&y=2');
    expect(httpsUrl('http://a.b')).toBeUndefined();
    expect(httpsUrl('javascript:alert(1)')).toBeUndefined();
  });
});
